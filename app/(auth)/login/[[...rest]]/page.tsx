import { SignIn } from "@clerk/nextjs";
import { dark } from "@clerk/themes";

import { AuthMarketingHeader } from "@/app/components/auth/auth-marketing-header";

export default function LoginPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center">
      <AuthMarketingHeader />
      <SignIn
        fallbackRedirectUrl="/onboarding"
        signUpFallbackRedirectUrl="/onboarding"
        appearance={{
          theme: dark
        }}
      />
    </main>
  );
}