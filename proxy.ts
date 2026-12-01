import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { hasCompletedOnboarding } from "@/app/lib/auth/onboarding-status";
import {
  isAuthPath,
  isClerkHandshake,
  isPublicPath,
  resolveRouteAccess,
  safeReturnPath,
} from "@/app/lib/auth/route-access";

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  const { pathname, searchParams, origin } = request.nextUrl;
  const handshake = isClerkHandshake(pathname, searchParams);
  const returnPath = safeReturnPath(searchParams.get("redirect_url"), origin);
  const shouldCheckOnboarding =
    Boolean(userId) &&
    !handshake &&
    !pathname.startsWith("/api/") &&
    (isAuthPath(pathname) || !isPublicPath(pathname));

  const completed = userId && shouldCheckOnboarding
    ? await hasCompletedOnboarding(userId)
    : false;

  const decision = resolveRouteAccess({
    pathname,
    isSignedIn: Boolean(userId),
    hasCompletedOnboarding: completed,
    returnPath,
    isHandshake: handshake,
  });

  if (decision.action === "redirect") {
    return NextResponse.redirect(new URL(decision.to, request.url));
  }

  if (decision.action === "protect") {
    await auth.protect();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
