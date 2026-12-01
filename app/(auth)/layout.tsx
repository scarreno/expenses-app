import { AppFooter } from "@/app/components/layout/app-footer";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <AppFooter />
    </>
  );
}
