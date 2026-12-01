import { describe, expect, it } from "vitest";

import {
  APP_ENTRY_PATH,
  APP_HOME_PATH,
  isPublicPath,
  resolveRouteAccess,
  safeReturnPath,
} from "@/app/lib/auth/route-access";

const origin = "http://localhost:3001";

function access(overrides: Partial<Parameters<typeof resolveRouteAccess>[0]> = {}) {
  return resolveRouteAccess({
    pathname: "/",
    isSignedIn: false,
    hasCompletedOnboarding: false,
    returnPath: null,
    isHandshake: false,
    ...overrides,
  });
}

describe("safeReturnPath", () => {
  it("keeps in-app paths and same-origin absolute URLs", () => {
    expect(safeReturnPath("/receipts/abc", origin)).toBe("/receipts/abc");
    expect(safeReturnPath("http://localhost:3001/dashboard?month=10", origin)).toBe(
      "/dashboard?month=10"
    );
  });

  it("rejects external, auth, and onboarding targets", () => {
    expect(safeReturnPath("https://evil.example/dashboard", origin)).toBeNull();
    expect(safeReturnPath("/login", origin)).toBeNull();
    expect(safeReturnPath("/sign-up/verify", origin)).toBeNull();
    expect(safeReturnPath("http://localhost:3001/onboarding", origin)).toBeNull();
    expect(safeReturnPath("//evil.example", origin)).toBeNull();
  });
});

describe("resolveRouteAccess", () => {
  it("keeps the landing page public for signed-out and signed-in visitors", () => {
    expect(isPublicPath("/")).toBe(true);
    expect(access()).toEqual({ action: "allow" });
    expect(access({ isSignedIn: true, hasCompletedOnboarding: true })).toEqual({
      action: "allow",
    });
  });

  it("lets signed-out visitors open login and sign-up", () => {
    expect(access({ pathname: "/login" })).toEqual({ action: "allow" });
    expect(access({ pathname: "/sign-up/verify-email-address" })).toEqual({
      action: "allow",
    });
  });

  it("sends a new session to onboarding and keeps a safe return path", () => {
    expect(
      access({
        pathname: "/login",
        isSignedIn: true,
        returnPath: "/receipts",
      })
    ).toEqual({
      action: "redirect",
      to: "/onboarding?redirect_url=%2Freceipts",
    });
  });

  it("sends a completed session to the return path or the dashboard", () => {
    expect(APP_ENTRY_PATH).toBe("/dashboard");
    expect(
      access({
        pathname: "/sign-up",
        isSignedIn: true,
        hasCompletedOnboarding: true,
        returnPath: "/upload",
      })
    ).toEqual({ action: "redirect", to: "/upload" });
    expect(
      access({
        pathname: "/login",
        isSignedIn: true,
        hasCompletedOnboarding: true,
      })
    ).toEqual({ action: "redirect", to: "/dashboard" });
  });

  it("does not interrupt a Clerk handshake", () => {
    expect(
      access({
        pathname: "/login/sso-callback",
        isSignedIn: true,
        isHandshake: true,
      })
    ).toEqual({ action: "allow" });
  });

  it("moves a finished user off onboarding and an unfinished user into it", () => {
    expect(
      access({
        pathname: "/onboarding",
        isSignedIn: true,
        hasCompletedOnboarding: true,
      })
    ).toEqual({ action: "redirect", to: "/dashboard" });
    expect(
      access({
        pathname: "/dashboard",
        isSignedIn: true,
        hasCompletedOnboarding: false,
      })
    ).toEqual({
      action: "redirect",
      to: "/onboarding?redirect_url=%2Fdashboard",
    });
    expect(
      access({
        pathname: "/onboarding",
        isSignedIn: true,
        hasCompletedOnboarding: false,
      })
    ).toEqual({ action: "protect" });
  });

  it("protects the application, dashboard, and private APIs", () => {
    expect(APP_HOME_PATH).toBe("/home");
    expect(access({ pathname: "/home" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/dashboard" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/receipts/receipt-1" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/onboarding" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/api/receipts" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/api/settings" })).toEqual({ action: "protect" });
    expect(access({ pathname: "/api/notifications" })).toEqual({ action: "protect" });
  });

  it("leaves the existing public upload endpoint unprotected by the page gate", () => {
    expect(access({ pathname: "/api/receipts/upload-file" })).toEqual({ action: "allow" });
    expect(access({ pathname: "/api/receipts/upload-file/extra" })).toEqual({
      action: "allow",
    });
  });

  it("does not treat nearby paths as public", () => {
    expect(isPublicPath("/login-help")).toBe(false);
    expect(isPublicPath("/home")).toBe(false);
    expect(isPublicPath("/api/receipts/upload-file-other")).toBe(false);
  });
});
