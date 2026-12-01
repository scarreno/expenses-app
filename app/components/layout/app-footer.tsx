import { APP_VERSION } from "@/lib/utils/app-version";

export function AppFooter() {
  return (
    <footer
      style={{
        marginTop: 32,
        padding: 24,
        borderTop: "1px solid #333",
        textAlign: "center",
        color: "#777",
        fontSize: 14,
      }}
    >
      Developed by Sergio © {new Date().getFullYear()} · v{APP_VERSION}
    </footer>
  );
}
