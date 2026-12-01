import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";

import {
  isClerkHandshake,
  REQUEST_PATH_HEADER,
  resolveRouteAccess,
  safeReturnPath,
} from "@/app/lib/auth/route-access";

function nextWithPath(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set(
    REQUEST_PATH_HEADER,
    `${request.nextUrl.pathname}${request.nextUrl.search}`
  );

  return response;
}

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  const { pathname, searchParams, origin } = request.nextUrl;
  const handshake = isClerkHandshake(pathname, searchParams);
  const returnPath = safeReturnPath(searchParams.get("redirect_url"), origin);

  const decision = resolveRouteAccess({
    pathname,
    isSignedIn: Boolean(userId),
    returnPath,
    isHandshake: handshake,
  });

  if (decision.action === "redirect") {
    return NextResponse.redirect(new URL(decision.to, request.url));
  }

  if (decision.action === "protect") {
    await auth.protect();
  }

  return nextWithPath(request);
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
