import { auth } from "@clerk/nextjs/server";

import { MarketingHeader } from "@/app/components/marketing/marketing-header";
import { getDictionary } from "@/app/lib/i18n/get-dictionary";
import { getRequestLanguage } from "@/app/lib/i18n/get-request-language";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language = await getRequestLanguage();
  const dictionary = getDictionary(language);
  const { userId } = await auth();

  return (
    <>
      <MarketingHeader dictionary={dictionary} isSignedIn={Boolean(userId)} />
      {children}
    </>
  );
}
