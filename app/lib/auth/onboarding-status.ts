import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  REQUEST_PATH_HEADER,
  resolveOnboardingAccess,
} from "@/app/lib/auth/route-access";
import { prisma } from "@/app/lib/database/prisma";

export async function hasCompletedOnboarding(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  return user !== null;
}

/**
 * Stops an authenticated session that has no database user from rendering
 * application pages. The edge proxy cannot make this query.
 */
export async function redirectIfOnboardingRequired() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/login");
  }

  if (await hasCompletedOnboarding(userId)) {
    return;
  }

  const headerStore = await headers();
  const pathname = headerStore.get(REQUEST_PATH_HEADER) ?? "";
  const decision = resolveOnboardingAccess({
    pathname,
    hasCompletedOnboarding: false,
  });

  if (decision.action === "redirect") {
    redirect(decision.to);
  }
}
