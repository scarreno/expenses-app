import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { ONBOARDING_PATH, resolveRouteAccess } from "@/app/lib/auth/route-access";

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  const decision = resolveRouteAccess(request.nextUrl.pathname, Boolean(userId));

  if (decision === "redirect-onboarding") {
    return NextResponse.redirect(new URL(ONBOARDING_PATH, request.url));
  }

  if (decision === "protect") {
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
