import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

const FORBIDDEN_SPECIFIERS = [
  "pg",
  "@prisma/adapter-pg",
  "@prisma/client",
  "@/app/lib/database/prisma",
  "@/app/lib/auth/onboarding-status",
  "@/app/generated/prisma/client",
];

function resolveLocal(specifier: string, fromFile: string) {
  const base = specifier.startsWith("@/")
    ? path.join(ROOT, specifier.slice(2))
    : specifier.startsWith(".")
      ? path.resolve(path.dirname(fromFile), specifier)
      : null;

  if (!base) {
    return null;
  }

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];

  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

function specifiersIn(file: string) {
  const source = readFileSync(file, "utf8");
  const found = new Set<string>();
  const patterns = [
    /\bfrom\s+["']([^"']+)["']/g,
    /\bimport\s+["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
  ];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      found.add(match[1]);
    }
  }

  return [...found];
}

function dependencyGraph(entry: string) {
  const files = new Set<string>();
  const external = new Set<string>();
  const pending = [path.resolve(ROOT, entry)];

  while (pending.length > 0) {
    const file = pending.pop();

    if (!file || files.has(file)) {
      continue;
    }

    files.add(file);

    for (const specifier of specifiersIn(file)) {
      const local = resolveLocal(specifier, file);

      if (local) {
        pending.push(local);
        continue;
      }

      external.add(specifier);
    }
  }

  return { files: [...files], external: [...external] };
}

describe("proxy edge boundary", () => {
  it("does not import Prisma, PostgreSQL, or onboarding status", () => {
    const graph = dependencyGraph("proxy.ts");
    const forbiddenExternal = graph.external.filter((specifier) =>
      FORBIDDEN_SPECIFIERS.some(
        (forbidden) => specifier === forbidden || specifier.startsWith(`${forbidden}/`)
      )
    );
    const forbiddenFiles = graph.files.filter((file) =>
      file.includes(`${path.sep}app${path.sep}lib${path.sep}database${path.sep}prisma.ts`) ||
      file.includes(`${path.sep}app${path.sep}lib${path.sep}auth${path.sep}onboarding-status.ts`) ||
      file.includes(`${path.sep}app${path.sep}generated${path.sep}prisma${path.sep}`)
    );

    expect(forbiddenExternal).toEqual([]);
    expect(forbiddenFiles).toEqual([]);
    expect(graph.files.some((file) => file.endsWith(`${path.sep}proxy.ts`))).toBe(true);
    expect(
      graph.files.some((file) => file.endsWith(`${path.sep}app${path.sep}lib${path.sep}auth${path.sep}route-access.ts`))
    ).toBe(true);
  });
});
