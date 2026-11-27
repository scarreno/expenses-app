import Image from "next/image";
import {
  IconCategory,
  IconChartBar,
  IconDeviceMobile,
  IconListDetails,
  IconReceipt,
  IconScan,
} from "@tabler/icons-react";

import { MarketingActions } from "@/app/components/marketing/marketing-actions";
import type { Dictionary } from "@/app/types/dictionary";
import { Card, CardHeader } from "@/components/ui/card";
import previewImage from "@/docs/screenshots/preview.png";

type LandingPageProps = {
  dictionary: Dictionary;
  isSignedIn: boolean;
};

const overviewKeys = ["organize", "habits", "everyday"] as const;
const stepKeys = ["capture", "organize", "review"] as const;
const featureKeys = [
  "scanning",
  "extraction",
  "categories",
  "history",
  "analytics",
  "mobile",
] as const;

const featureIcons = {
  scanning: IconScan,
  extraction: IconListDetails,
  categories: IconCategory,
  history: IconReceipt,
  analytics: IconChartBar,
  mobile: IconDeviceMobile,
} as const;

export function LandingPage({ dictionary, isSignedIn }: LandingPageProps) {
  const copy = dictionary.marketing;

  return (
    <main>
      <section aria-labelledby="hero-heading" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <h1
              id="hero-heading"
              className="text-4xl font-bold tracking-tight text-balance sm:text-5xl"
            >
              {copy.hero.title}
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              {copy.hero.description}
            </p>
            <MarketingActions
              dictionary={dictionary}
              isSignedIn={isSignedIn}
              size="lg"
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="overview-heading"
        className="border-t border-border py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <h2 id="overview-heading" className="text-2xl font-bold tracking-tight">
              {copy.overview.title}
            </h2>
            <p className="text-muted-foreground">{copy.overview.description}</p>
          </div>

          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {overviewKeys.map((key) => {
              const point = copy.overview.points[key];

              return (
                <li key={key} className="space-y-2 border-t border-border pt-4">
                  <h3 className="font-medium">{point.title}</h3>
                  <p className="text-sm text-muted-foreground">{point.description}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-heading"
        className="border-t border-border py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <h2 id="how-it-works-heading" className="text-2xl font-bold tracking-tight">
              {copy.howItWorks.title}
            </h2>
            <p className="text-muted-foreground">{copy.howItWorks.description}</p>
          </div>

          <ol className="mt-10 grid list-none gap-8 md:grid-cols-3">
            {stepKeys.map((key, index) => {
              const step = copy.howItWorks.steps[key];

              return (
                <li key={key} className="space-y-3">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm font-medium"
                  >
                    {index + 1}
                  </span>
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="features-heading"
        className="border-t border-border py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <h2 id="features-heading" className="text-2xl font-bold tracking-tight">
              {copy.features.title}
            </h2>
            <p className="text-muted-foreground">{copy.features.description}</p>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featureKeys.map((key) => {
              const feature = copy.features.items[key];
              const Icon = featureIcons[key];

              return (
                <li key={key}>
                  <Card className="h-full">
                    <CardHeader className="space-y-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <Icon size={22} aria-hidden="true" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base leading-snug font-medium">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </CardHeader>
                  </Card>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="preview-heading"
        className="border-t border-border py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="preview-heading" className="text-2xl font-bold tracking-tight">
            {copy.preview.title}
          </h2>

          <figure className="mt-8 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
            <Image
              src={previewImage}
              alt={copy.preview.imageAlt}
              sizes="(min-width: 1280px) 1120px, 100vw"
              style={{ width: "100%", height: "auto" }}
            />
            <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
              {copy.preview.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="cta-heading" className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <div className="space-y-3">
              <h2 id="cta-heading" className="text-2xl font-bold tracking-tight">
                {isSignedIn ? copy.cta.signedInTitle : copy.cta.title}
              </h2>
              <p className="text-muted-foreground">
                {isSignedIn ? copy.cta.signedInDescription : copy.cta.description}
              </p>
            </div>
            <MarketingActions
              dictionary={dictionary}
              isSignedIn={isSignedIn}
              size="lg"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
