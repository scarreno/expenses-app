import { describe, expect, it } from "vitest";

import {
  APP_HOME_PATH,
  isPublicPath,
  resolveRouteAccess,
} from "@/app/lib/auth/route-access";

describe("resolveRouteAccess", () => {
  it("keeps the landing page public for signed-out and signed-in visitors", () => {
    expect(isPublicPath("/")).toBe(true);
    expect(resolveRouteAccess("/", false)).toBe("allow");
    expect(resolveRouteAccess("/", true)).toBe("allow");
  });

  it("allows authentication pages and sends an existing session to onboarding", () => {
    expect(resolveRouteAccess("/login", false)).toBe("allow");
    expect(resolveRouteAccess("/login/factor-one", false)).toBe("allow");
    expect(resolveRouteAccess("/sign-up", false)).toBe("allow");
    expect(resolveRouteAccess("/sign-up/verify-email-address", true)).toBe(
      "redirect-onboarding"
    );
    expect(resolveRouteAccess("/login", true)).toBe("redirect-onboarding");
  });

  it("protects the application home, dashboard, and private APIs", () => {
    expect(APP_HOME_PATH).toBe("/home");
    expect(resolveRouteAccess("/home", false)).toBe("protect");
    expect(resolveRouteAccess("/dashboard", false)).toBe("protect");
    expect(resolveRouteAccess("/receipts/receipt-1", false)).toBe("protect");
    expect(resolveRouteAccess("/onboarding", false)).toBe("protect");
    expect(resolveRouteAccess("/api/receipts", false)).toBe("protect");
    expect(resolveRouteAccess("/api/settings", false)).toBe("protect");
    expect(resolveRouteAccess("/api/notifications", false)).toBe("protect");
  });

  it("leaves the existing public upload endpoint unprotected by the page gate", () => {
    expect(resolveRouteAccess("/api/receipts/upload-file", false)).toBe("allow");
    expect(resolveRouteAccess("/api/receipts/upload-file/extra", false)).toBe("allow");
  });

  it("does not treat nearby paths as public", () => {
    expect(isPublicPath("/login-help")).toBe(false);
    expect(isPublicPath("/home")).toBe(false);
    expect(isPublicPath("/api/receipts/upload-file-other")).toBe(false);
  });
});
