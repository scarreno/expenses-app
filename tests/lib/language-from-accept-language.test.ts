import { describe, expect, it } from "vitest";

import { en } from "@/app/lib/i18n/dictionaries/en";
import { es } from "@/app/lib/i18n/dictionaries/es";
import { languageFromAcceptLanguage } from "@/app/lib/i18n/language-from-accept-language";

describe("languageFromAcceptLanguage", () => {
  it("defaults to English when the header is missing or unsupported", () => {
    expect(languageFromAcceptLanguage(null)).toBe("en");
    expect(languageFromAcceptLanguage("")).toBe("en");
    expect(languageFromAcceptLanguage("fr-FR,fr;q=0.9")).toBe("en");
    expect(languageFromAcceptLanguage("*")).toBe("en");
  });

  it("prefers the supported language with the highest quality", () => {
    expect(languageFromAcceptLanguage("es-CL,es;q=0.9,en;q=0.8")).toBe("es");
    expect(languageFromAcceptLanguage("en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(languageFromAcceptLanguage("en;q=0.4, es;q=0.9")).toBe("es");
  });
});

describe("marketing copy", () => {
  it("uses the landing headlines in English and Spanish", () => {
    expect(en.marketing.hero.title).toBe("Keep your receipts. Understand your spending.");
    expect(es.marketing.hero.title).toBe("Guarda tus boletas. Entiende tus gastos.");
    expect(en.marketing.meta.title).toBe(en.marketing.hero.title);
    expect(es.marketing.meta.title).toBe(es.marketing.hero.title);
  });
});
