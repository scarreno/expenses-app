import Link from "next/link";

import { APP_NAME } from "@/app/lib/brand";

export function AuthMarketingHeader() {
  return (
    <h1 className="mb-8 text-center text-2xl font-semibold tracking-tight">
      <Link
        href="/"
        className="rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {APP_NAME}
      </Link>
    </h1>
  );
}
