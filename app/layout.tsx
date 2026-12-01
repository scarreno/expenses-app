import { Toaster } from "sonner";
import "./globals.css";

import type { Metadata } from "next";
import { Inter, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/app/components/auth/auth-provider";
import { APP_DESCRIPTION, APP_NAME } from "@/app/lib/brand";
import { getRequestLanguage } from "@/app/lib/i18n/get-request-language";
import { cn } from "@/lib/utils";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});


const fontSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});


export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language = await getRequestLanguage();

  return (
    <html
        lang={language}
        className={cn(
          "dark font-sans",
          fontSans.variable,
          fontSerif.variable,
          fontMono.variable
        )}
      >
      <body>
        <AuthProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}