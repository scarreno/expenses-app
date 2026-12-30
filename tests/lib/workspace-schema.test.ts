import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  DEFAULT_ENABLED_WORKSPACE_MODULES,
  IMPLEMENTED_WORKSPACE_MODULES,
  WORKSPACE_INVITATION_STATUS_VALUES,
  WORKSPACE_MODULE,
  WORKSPACE_ROLE_VALUES,
  WORKSPACE_TYPE_VALUES,
  isImplementedWorkspaceModule,
  isWorkspaceInvitationStatus,
  isWorkspaceRole,
  isWorkspaceType,
} from "@/app/lib/workspaces/workspace-model";

const migrationSql = readFileSync(
  path.join(
    process.cwd(),
    "prisma/migrations/20261230122000_add_workspace_data_model/migration.sql"
  ),
  "utf8"
);

function constraintValues(sql: string, constraintName: string) {
  const match = sql.match(
    new RegExp(
      `CONSTRAINT "${constraintName}" CHECK \\(\\s*"[A-Za-z]+" IN \\(([\\s\\S]*?)\\)\\s*\\)`
    )
  );

  if (!match?.[1]) {
    throw new Error(`Missing check constraint ${constraintName}`);
  }

  return [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1]);
}

describe("workspace module registry", () => {
  it("registers receipts as the only implemented module and default", () => {
    expect(IMPLEMENTED_WORKSPACE_MODULES).toEqual([WORKSPACE_MODULE.RECEIPTS]);
    expect(DEFAULT_ENABLED_WORKSPACE_MODULES).toEqual([
      WORKSPACE_MODULE.RECEIPTS,
    ]);
    expect(isImplementedWorkspaceModule("receipts")).toBe(true);
    expect(isImplementedWorkspaceModule("budgets")).toBe(false);
  });

  it("accepts only the supported workspace type, role, and invitation status values", () => {
    expect(WORKSPACE_TYPE_VALUES.every(isWorkspaceType)).toBe(true);
    expect(WORKSPACE_ROLE_VALUES.every(isWorkspaceRole)).toBe(true);
    expect(
      WORKSPACE_INVITATION_STATUS_VALUES.every(isWorkspaceInvitationStatus)
    ).toBe(true);
    expect(isWorkspaceType("TEAM")).toBe(false);
    expect(isWorkspaceRole("ADMIN")).toBe(false);
    expect(isWorkspaceInvitationStatus("OPEN")).toBe(false);
  });
});

describe("workspace migration SQL", () => {
  it("adds expand-only workspace tables, nullable references, and indexes", () => {
    expect(migrationSql).toContain('CREATE TABLE "Workspace"');
    expect(migrationSql).toContain('CREATE TABLE "WorkspaceMember"');
    expect(migrationSql).toContain('CREATE TABLE "WorkspaceInvitation"');
    expect(migrationSql).toContain(
      'ALTER TABLE "Receipt" ADD COLUMN     "workspaceId" TEXT;'
    );
    expect(migrationSql).toContain(
      'ALTER TABLE "Category" ADD COLUMN     "workspaceId" TEXT;'
    );
    expect(migrationSql).toContain(
      `DEFAULT ARRAY['receipts']::TEXT[]`
    );
    expect(migrationSql).toContain(
      'CREATE UNIQUE INDEX "Workspace_personalOwnerId_key"'
    );
    expect(migrationSql).toContain(
      'CREATE UNIQUE INDEX "WorkspaceMember_workspaceId_userId_key"'
    );
    expect(migrationSql).toContain(
      'CREATE UNIQUE INDEX "WorkspaceInvitation_tokenHash_key"'
    );
    expect(migrationSql).toContain(
      'CREATE UNIQUE INDEX "WorkspaceInvitation_pending_workspace_email_key"'
    );
    expect(migrationSql).toContain('WHERE "status" = \'PENDING\'');
    expect(migrationSql).toContain('CREATE INDEX "Receipt_workspaceId_idx"');
    expect(migrationSql).toContain(
      'CREATE INDEX "Receipt_workspaceId_status_createdAt_idx"'
    );
    expect(migrationSql).toContain('CREATE INDEX "Category_workspaceId_idx"');
    expect(migrationSql).toContain(
      'CREATE UNIQUE INDEX "Category_workspaceId_code_key"'
    );
  });

  it("keeps type, role, status, and personal-owner checks aligned with the registry", () => {
    expect(constraintValues(migrationSql, "Workspace_type_check")).toEqual([
      ...WORKSPACE_TYPE_VALUES,
    ]);
    expect(constraintValues(migrationSql, "WorkspaceMember_role_check")).toEqual([
      ...WORKSPACE_ROLE_VALUES,
    ]);
    expect(
      constraintValues(migrationSql, "WorkspaceInvitation_role_check")
    ).toEqual([...WORKSPACE_ROLE_VALUES]);
    expect(
      constraintValues(migrationSql, "WorkspaceInvitation_status_check")
    ).toEqual([...WORKSPACE_INVITATION_STATUS_VALUES]);
    expect(migrationSql).toContain(
      'CONSTRAINT "Workspace_personal_owner_check"'
    );
    expect(migrationSql).toContain(
      `"type" = 'PERSONAL' AND "personalOwnerId" IS NOT NULL`
    );
    expect(migrationSql).toContain(
      `"type" = 'SHARED' AND "personalOwnerId" IS NULL`
    );
  });

  it("does not backfill or rewrite existing receipt and category ownership", () => {
    expect(migrationSql).not.toMatch(/UPDATE\s+"Receipt"/i);
    expect(migrationSql).not.toMatch(/UPDATE\s+"Category"/i);
    expect(migrationSql).not.toMatch(/ALTER COLUMN\s+"workspaceId"\s+SET NOT NULL/i);
    expect(migrationSql).toContain("Category.userId");
    expect(migrationSql).toContain("#122");
  });
});
