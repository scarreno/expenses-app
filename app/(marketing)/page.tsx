import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { LandingPage } from "@/app/components/marketing/landing-page";
import { getDictionary } from "@/app/lib/i18n/get-dictionary";
import { getRequestLanguage } from "@/app/lib/i18n/get-request-language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const dictionary = getDictionary(language);

  return {
    title: dictionary.marketing.meta.title,
    description: dictionary.marketing.meta.description,
  };
}

export default async function MarketingPage() {
  const language = await getRequestLanguage();
  const dictionary = getDictionary(language);
  const { userId } = await auth();

  return <LandingPage dictionary={dictionary} isSignedIn={Boolean(userId)} />;
}
