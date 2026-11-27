export const APP_HOME_PATH = "/home";
export const ONBOARDING_PATH = "/onboarding";

const PUBLIC_PREFIXES = ["/login", "/sign-up", "/api/receipts/upload-file"] as const;

export type RouteAccess = "allow" | "protect" | "redirect-onboarding";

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

/**
 * Signed-in visitors stay on `/` so the public landing page cannot redirect
 * back into onboarding. Auth pages still send an existing session to onboarding.
 */
export function resolveRouteAccess(pathname: string, isSignedIn: boolean): RouteAccess {
  if (isSignedIn && isAuthPath(pathname)) {
    return "redirect-onboarding";
  }

  if (!isPublicPath(pathname)) {
    return "protect";
  }

  return "allow";
}
