import { cache } from "react";
import { headers } from "next/headers";

import { getCurrentUserOrNull } from "@/app/lib/auth/auth-user";
import { languageFromAcceptLanguage } from "@/app/lib/i18n/language-from-accept-language";
import { getUserSettings } from "@/app/lib/settings/get-user-settings";
import type { SupportedLanguage } from "@/app/types/dictionary";

function normalizeLanguage(language?: string | null): SupportedLanguage | null {
  if (language === "en" || language === "es") {
    return language;
  }

  return null;
}

export const getRequestLanguage = cache(async (): Promise<SupportedLanguage> => {
  const user = await getCurrentUserOrNull();

  if (user) {
    const settings = await getUserSettings(user.id);
    const language = normalizeLanguage(settings.language);

    if (language) {
      return language;
    }
  }

  const headerStore = await headers();

  return languageFromAcceptLanguage(headerStore.get("accept-language"));
});
