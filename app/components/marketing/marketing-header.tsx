import Link from "next/link";

import { MarketingActions } from "@/app/components/marketing/marketing-actions";
import { APP_NAME } from "@/app/lib/brand";
import type { Dictionary } from "@/app/types/dictionary";

type MarketingHeaderProps = {
  dictionary: Dictionary;
  isSignedIn: boolean;
};

export function MarketingHeader({ dictionary, isSignedIn }: MarketingHeaderProps) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-sm text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {APP_NAME}
        </Link>

        <nav aria-label={dictionary.marketing.nav.label}>
          <MarketingActions dictionary={dictionary} isSignedIn={isSignedIn} />
        </nav>
      </div>
    </header>
  );
}
