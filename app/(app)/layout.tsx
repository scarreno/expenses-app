import Link from "next/link";

import { AppFooter } from "@/app/components/layout/app-footer";
import { Navigation } from "@/app/components/navigation";
import { redirectIfOnboardingRequired } from "@/app/lib/auth/onboarding-status";
import { APP_HOME_PATH } from "@/app/lib/auth/route-access";
import { getDictionary } from "@/app/lib/i18n/get-dictionary";
import { getRequestLanguage } from "@/app/lib/i18n/get-request-language";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectIfOnboardingRequired();

  const language = await getRequestLanguage();
  const dictionary = getDictionary(language);

  return (
    <>
      <header className="flex items-center gap-6 border-b border-border px-8 py-4">
        <Link href={APP_HOME_PATH} className="hidden text-sm font-semibold lg:block">
          <strong className="text-lg font-semibold">{dictionary.common.appName}</strong>
        </Link>

        <Navigation dictionary={dictionary} />
      </header>

      {children}

      <AppFooter />
    </>
  );
}
