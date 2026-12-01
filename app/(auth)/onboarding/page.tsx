import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { resolveOnboardingDestination, safeReturnPath } from "@/app/lib/auth/route-access";
import { prisma } from "@/app/lib/database/prisma";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/login");
  }

  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId },
  });

  const params = await searchParams;
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${proto}://${host}` : undefined;
  const returnPath = safeReturnPath(params.redirect_url ?? null, origin);

  redirect(resolveOnboardingDestination(returnPath));
}
