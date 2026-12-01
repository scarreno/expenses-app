import Link from "next/link";

import { APP_ENTRY_PATH } from "@/app/lib/auth/route-access";
import type { Dictionary } from "@/app/types/dictionary";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MarketingActionsProps = {
  dictionary: Dictionary;
  isSignedIn: boolean;
  className?: string;
  size?: "default" | "lg";
};

export function MarketingActions({
  dictionary,
  isSignedIn,
  className,
  size = "default",
}: MarketingActionsProps) {
  if (isSignedIn) {
    return (
      <div className={className}>
        <Button asChild size={size}>
          <Link href={APP_ENTRY_PATH}>{dictionary.marketing.actions.openApp}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button asChild size={size}>
        <Link href="/sign-up">{dictionary.marketing.actions.createAccount}</Link>
      </Button>
      <Button asChild variant="outline" size={size}>
        <Link href="/login">{dictionary.marketing.actions.signIn}</Link>
      </Button>
    </div>
  );
}
