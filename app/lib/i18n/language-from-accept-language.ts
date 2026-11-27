import type { SupportedLanguage } from "@/app/types/dictionary";

function supportedLanguage(tag: string): SupportedLanguage | null {
  const base = tag.toLowerCase().split("-")[0];

  if (base === "en" || base === "es") {
    return base;
  }

  return null;
}

export function languageFromAcceptLanguage(header: string | null): SupportedLanguage {
  if (!header) {
    return "en";
  }

  const ranked = header
    .split(",")
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(";");
      const tag = rawTag.trim().toLowerCase();
      const qParam = params.find((param) => param.trim().toLowerCase().startsWith("q="));
      const q = qParam ? Number(qParam.trim().slice(2)) : 1;

      return {
        tag,
        q: Number.isFinite(q) ? q : 0,
      };
    })
    .filter((item) => item.tag.length > 0 && item.tag !== "*")
    .sort((a, b) => b.q - a.q);

  for (const item of ranked) {
    const language = supportedLanguage(item.tag);

    if (language) {
      return language;
    }
  }

  return "en";
}
