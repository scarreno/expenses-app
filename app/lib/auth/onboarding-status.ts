import { prisma } from "@/app/lib/database/prisma";

export async function hasCompletedOnboarding(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  return user !== null;
}
