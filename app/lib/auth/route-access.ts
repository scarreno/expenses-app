export const APP_HOME_PATH = "/home";
export const APP_ENTRY_PATH = "/dashboard";
export const ONBOARDING_PATH = "/onboarding";

const PUBLIC_PREFIXES = ["/login", "/sign-up", "/api/receipts/upload-file"] as const;

export type RouteDecision =
  | { action: "allow" }
  | { action: "protect" }
  | { action: "redirect"; to: string };

function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isAuthPath(pathname: string) {
  return matchesPrefix(pathname, "/login") || matchesPrefix(pathname, "/sign-up");
}

export function isPublicPath(pathname: string) {
  if (pathname === "/") {
    return true;
  }

  return PUBLIC_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isClerkHandshake(
  pathname: string,
  searchParams: { has(name: string): boolean }
) {
  return (
    searchParams.has("__clerk_handshake") ||
    pathname.includes("/sso-callback") ||
    pathname.includes("/factor-")
  );
}

/**
 * Accepts an in-app path, or an absolute URL on the current origin.
 * Auth and onboarding URLs are rejected so they cannot redirect back into themselves.
 */
export function safeReturnPath(value: string | null, origin?: string): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  let path = trimmed;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const url = new URL(trimmed);

      if (!origin || url.origin !== origin) {
        return null;
      }

      path = `${url.pathname}${url.search}`;
    } catch {
      return null;
    }
  }

  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return null;
  }

  const pathname = path.split("?")[0];

  if (
    matchesPrefix(pathname, "/login") ||
    matchesPrefix(pathname, "/sign-up") ||
    matchesPrefix(pathname, "/onboarding")
  ) {
    return null;
  }

  return path;
}

function withReturnPath(path: string, returnPath: string | null) {
  if (!returnPath) {
    return path;
  }

  const params = new URLSearchParams({ redirect_url: returnPath });

  return `${path}?${params.toString()}`;
}

export function resolveRouteAccess(input: {
  pathname: string;
  isSignedIn: boolean;
  hasCompletedOnboarding: boolean;
  returnPath: string | null;
  isHandshake: boolean;
}): RouteDecision {
  const { pathname, isSignedIn, hasCompletedOnboarding, returnPath, isHandshake } = input;

  if (isHandshake) {
    return { action: "allow" };
  }

  if (isSignedIn && isAuthPath(pathname)) {
    if (!hasCompletedOnboarding) {
      return { action: "redirect", to: withReturnPath(ONBOARDING_PATH, returnPath) };
    }

    return { action: "redirect", to: returnPath ?? APP_ENTRY_PATH };
  }

  if (isSignedIn && pathname === ONBOARDING_PATH && hasCompletedOnboarding) {
    return { action: "redirect", to: returnPath ?? APP_ENTRY_PATH };
  }

  if (
    isSignedIn &&
    !hasCompletedOnboarding &&
    !isPublicPath(pathname) &&
    !pathname.startsWith("/api/") &&
    pathname !== ONBOARDING_PATH
  ) {
    return { action: "redirect", to: withReturnPath(ONBOARDING_PATH, pathname) };
  }

  if (!isPublicPath(pathname)) {
    return { action: "protect" };
  }

  return { action: "allow" };
}
