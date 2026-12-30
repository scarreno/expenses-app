-- Expand-only workspace data model for #114.
-- Existing receipts and categories keep user ownership. workspaceId stays nullable
-- until the #115 backfill. This migration does not rewrite existing rows.
--
-- Category.userId and Category_userId_code_key remain in place for backward
-- compatibility. They are transitional and must be revisited when categories
-- become fully workspace-scoped.
--
-- WorkspaceInvitation_pending_workspace_email_key allows one PENDING invitation
-- per workspace/email. Issue #122 must expire or otherwise resolve PENDING
-- invitations whose expiresAt is in the past before a replacement invitation
-- can be created.

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "workspaceId" TEXT;

-- AlterTable
ALTER TABLE "Receipt" ADD COLUMN     "workspaceId" TEXT;

-- CreateTable
CREATE TABLE "Workspace" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "personalOwnerId" TEXT,
    "enabledModules" TEXT[] DEFAULT ARRAY['receipts']::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkspaceMember" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkspaceMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkspaceInvitation" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "inviterUserId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "acceptedAt" TIMESTAMP(3),
    "acceptedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkspaceInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Workspace_personalOwnerId_key" ON "Workspace"("personalOwnerId");

-- CreateIndex
CREATE INDEX "WorkspaceMember_userId_idx" ON "WorkspaceMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkspaceMember_workspaceId_userId_key" ON "WorkspaceMember"("workspaceId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkspaceInvitation_tokenHash_key" ON "WorkspaceInvitation"("tokenHash");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_workspaceId_email_status_idx" ON "WorkspaceInvitation"("workspaceId", "email", "status");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_email_status_idx" ON "WorkspaceInvitation"("email", "status");

-- CreateIndex
CREATE INDEX "Category_workspaceId_idx" ON "Category"("workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Category_workspaceId_code_key" ON "Category"("workspaceId", "code");

-- CreateIndex
CREATE INDEX "Receipt_workspaceId_idx" ON "Receipt"("workspaceId");

-- CreateIndex
CREATE INDEX "Receipt_workspaceId_status_createdAt_idx" ON "Receipt"("workspaceId", "status", "createdAt");

-- AddForeignKey
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_personalOwnerId_fkey" FOREIGN KEY ("personalOwnerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceMember" ADD CONSTRAINT "WorkspaceMember_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceMember" ADD CONSTRAINT "WorkspaceMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_inviterUserId_fkey" FOREIGN KEY ("inviterUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_acceptedByUserId_fkey" FOREIGN KEY ("acceptedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddConstraint
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_type_check" CHECK (
  "type" IN ('PERSONAL', 'SHARED')
);

-- AddConstraint
ALTER TABLE "Workspace" ADD CONSTRAINT "Workspace_personal_owner_check" CHECK (
  ("type" = 'PERSONAL' AND "personalOwnerId" IS NOT NULL)
  OR ("type" = 'SHARED' AND "personalOwnerId" IS NULL)
);

-- AddConstraint
ALTER TABLE "WorkspaceMember" ADD CONSTRAINT "WorkspaceMember_role_check" CHECK (
  "role" IN ('OWNER', 'MEMBER', 'VIEWER')
);

-- AddConstraint
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_role_check" CHECK (
  "role" IN ('OWNER', 'MEMBER', 'VIEWER')
);

-- AddConstraint
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_status_check" CHECK (
  "status" IN ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED')
);

-- CreateIndex
-- One active PENDING invitation per workspace and email. Expired rows that
-- remain PENDING still occupy this slot until #122 resolves them.
CREATE UNIQUE INDEX "WorkspaceInvitation_pending_workspace_email_key"
ON "WorkspaceInvitation"("workspaceId", "email")
WHERE "status" = 'PENDING';
