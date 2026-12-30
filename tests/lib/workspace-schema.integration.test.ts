import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { loadLocalEnv } from "@/workers/load-env";
import {
  DEFAULT_ENABLED_WORKSPACE_MODULES,
  WORKSPACE_INVITATION_STATUS,
  WORKSPACE_ROLE,
  WORKSPACE_TYPE,
} from "@/app/lib/workspaces/workspace-model";

loadLocalEnv();

const describeWithDb = process.env.DATABASE_URL ? describe : describe.skip;

type PrismaClient = typeof import("@/app/lib/database/prisma").prisma;

describeWithDb("workspace schema constraints", { timeout: 30_000 }, () => {
  let prisma: PrismaClient;
  const userIds: string[] = [];
  const workspaceIds: string[] = [];

  beforeAll(async () => {
    prisma = (await import("@/app/lib/database/prisma")).prisma;
  });

  afterAll(async () => {
    if (!prisma) {
      return;
    }

    if (userIds.length > 0) {
      await prisma.receipt.deleteMany({ where: { userId: { in: userIds } } });
      await prisma.category.deleteMany({ where: { userId: { in: userIds } } });
    }

    if (workspaceIds.length > 0) {
      await prisma.workspaceInvitation.deleteMany({
        where: { workspaceId: { in: workspaceIds } },
      });
      await prisma.workspaceMember.deleteMany({
        where: { workspaceId: { in: workspaceIds } },
      });
      await prisma.receipt.deleteMany({
        where: { workspaceId: { in: workspaceIds } },
      });
      await prisma.category.deleteMany({
        where: { workspaceId: { in: workspaceIds } },
      });
      await prisma.workspace.deleteMany({
        where: { id: { in: workspaceIds } },
      });
    }

    if (userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
  });

  it("defaults enabledModules to receipts and allows nullable workspace references", async () => {
    const userId = await createUser();
    const workspace = await prisma.workspace.create({
      data: {
        name: "Personal",
        type: WORKSPACE_TYPE.PERSONAL,
        personalOwnerId: userId,
      },
    });
    workspaceIds.push(workspace.id);

    expect(workspace.enabledModules).toEqual([
      ...DEFAULT_ENABLED_WORKSPACE_MODULES,
    ]);

    const receipt = await prisma.receipt.create({
      data: {
        userId,
        status: "PROCESSED",
      },
    });
    const category = await prisma.category.create({
      data: {
        userId,
        code: "MEAT",
      },
    });

    expect(receipt.workspaceId).toBeNull();
    expect(category.workspaceId).toBeNull();
    expect(category.userId).toBe(userId);

    const assignedReceipt = await prisma.receipt.create({
      data: {
        userId,
        workspaceId: workspace.id,
        status: "PROCESSED",
      },
    });
    const assignedCategory = await prisma.category.create({
      data: {
        userId,
        workspaceId: workspace.id,
        code: "FUEL",
      },
    });

    expect(assignedReceipt.workspaceId).toBe(workspace.id);
    expect(assignedCategory.workspaceId).toBe(workspace.id);

    await expectDbFailure(() =>
      prisma.category.create({
        data: {
          userId,
          workspaceId: workspace.id,
          code: "FUEL",
        },
      })
    );
  });

  it("rejects invalid workspace type, member role, invitation role, and invitation status", async () => {
    const userId = await createUser();
    const workspace = await createSharedWorkspace("Constraint House");

    await expectDbFailure(() =>
      prisma.workspace.create({
        data: {
          name: "Invalid",
          type: "TEAM",
        },
      })
    );

    await expectDbFailure(() =>
      prisma.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId,
          role: "ADMIN",
        },
      })
    );

    await expectDbFailure(() =>
      prisma.workspaceInvitation.create({
        data: invitationData(workspace.id, userId, {
          role: "ADMIN",
        }),
      })
    );

    await expectDbFailure(() =>
      prisma.workspaceInvitation.create({
        data: invitationData(workspace.id, userId, {
          status: "OPEN",
        }),
      })
    );
  });

  it("enforces personal owner consistency, unique personal ownership, and unique membership", async () => {
    const ownerId = await createUser();
    const otherUserId = await createUser();

    await expectDbFailure(() =>
      prisma.workspace.create({
        data: {
          name: "Missing owner",
          type: WORKSPACE_TYPE.PERSONAL,
        },
      })
    );

    await expectDbFailure(() =>
      prisma.workspace.create({
        data: {
          name: "Shared with owner",
          type: WORKSPACE_TYPE.SHARED,
          personalOwnerId: ownerId,
        },
      })
    );

    const personal = await prisma.workspace.create({
      data: {
        name: "Personal",
        type: WORKSPACE_TYPE.PERSONAL,
        personalOwnerId: ownerId,
      },
    });
    workspaceIds.push(personal.id);

    await expectDbFailure(() =>
      prisma.workspace.create({
        data: {
          name: "Second personal",
          type: WORKSPACE_TYPE.PERSONAL,
          personalOwnerId: ownerId,
        },
      })
    );

    await prisma.workspaceMember.create({
      data: {
        workspaceId: personal.id,
        userId: ownerId,
        role: WORKSPACE_ROLE.OWNER,
      },
    });

    await expectDbFailure(() =>
      prisma.workspaceMember.create({
        data: {
          workspaceId: personal.id,
          userId: ownerId,
          role: WORKSPACE_ROLE.MEMBER,
        },
      })
    );

    await prisma.workspaceMember.create({
      data: {
        workspaceId: personal.id,
        userId: otherUserId,
        role: WORKSPACE_ROLE.VIEWER,
      },
    });
  });

  it("rejects missing foreign keys and duplicate invitation tokens or pending emails", async () => {
    const userId = await createUser();
    const workspace = await createSharedWorkspace("Invite House");
    const missingId = randomUUID();

    await expectDbFailure(() =>
      prisma.workspace.create({
        data: {
          name: "Unknown owner",
          type: WORKSPACE_TYPE.PERSONAL,
          personalOwnerId: missingId,
        },
      })
    );

    await expectDbFailure(() =>
      prisma.workspaceMember.create({
        data: {
          workspaceId: missingId,
          userId,
          role: WORKSPACE_ROLE.MEMBER,
        },
      })
    );

    await expectDbFailure(() =>
      prisma.receipt.create({
        data: {
          userId,
          workspaceId: missingId,
        },
      })
    );

    await expectDbFailure(() =>
      prisma.category.create({
        data: {
          userId,
          workspaceId: missingId,
          code: "FUEL",
        },
      })
    );

    const tokenHash = `token-${randomUUID()}`;
    await prisma.workspaceInvitation.create({
      data: invitationData(workspace.id, userId, {
        email: "member@example.com",
        tokenHash,
      }),
    });

    await expectDbFailure(() =>
      prisma.workspaceInvitation.create({
        data: invitationData(workspace.id, userId, {
          email: "other@example.com",
          tokenHash,
        }),
      })
    );

    await expectDbFailure(() =>
      prisma.workspaceInvitation.create({
        data: invitationData(workspace.id, userId, {
          email: "member@example.com",
          tokenHash: `token-${randomUUID()}`,
        }),
      })
    );

    await prisma.workspaceInvitation.create({
      data: invitationData(workspace.id, userId, {
        email: "member@example.com",
        status: WORKSPACE_INVITATION_STATUS.EXPIRED,
        tokenHash: `token-${randomUUID()}`,
      }),
    });
  });

  it("applies restrict and cascade referential actions", async () => {
    const ownerId = await createUser();
    const memberId = await createUser();
    const workspace = await prisma.workspace.create({
      data: {
        name: "Personal",
        type: WORKSPACE_TYPE.PERSONAL,
        personalOwnerId: ownerId,
      },
    });
    workspaceIds.push(workspace.id);

    await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: ownerId,
        role: WORKSPACE_ROLE.OWNER,
      },
    });
    await prisma.workspaceInvitation.create({
      data: invitationData(workspace.id, ownerId, {
        email: "guest@example.com",
      }),
    });

    const receipt = await prisma.receipt.create({
      data: {
        userId: ownerId,
        workspaceId: workspace.id,
      },
    });
    const category = await prisma.category.create({
      data: {
        userId: ownerId,
        workspaceId: workspace.id,
        code: "HOME",
      },
    });

    await expectDbFailure(() => prisma.user.delete({ where: { id: ownerId } }));
    await expectDbFailure(() =>
      prisma.workspace.delete({ where: { id: workspace.id } })
    );

    await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: memberId,
        role: WORKSPACE_ROLE.MEMBER,
      },
    });
    await expectDbFailure(() =>
      prisma.user.delete({ where: { id: memberId } })
    );

    await prisma.receipt.delete({ where: { id: receipt.id } });
    await prisma.category.delete({ where: { id: category.id } });
    await prisma.workspace.delete({ where: { id: workspace.id } });

    expect(
      await prisma.workspaceMember.count({ where: { workspaceId: workspace.id } })
    ).toBe(0);
    expect(
      await prisma.workspaceInvitation.count({
        where: { workspaceId: workspace.id },
      })
    ).toBe(0);
  });

  async function createUser() {
    const id = `workspace-schema-${randomUUID()}`;
    await prisma.user.create({ data: { id } });
    userIds.push(id);
    return id;
  }

  async function createSharedWorkspace(name: string) {
    const workspace = await prisma.workspace.create({
      data: {
        name,
        type: WORKSPACE_TYPE.SHARED,
      },
    });
    workspaceIds.push(workspace.id);
    return workspace;
  }
});

function invitationData(
  workspaceId: string,
  inviterUserId: string,
  overrides: {
    email?: string;
    role?: string;
    status?: string;
    tokenHash?: string;
  } = {}
) {
  return {
    workspaceId,
    inviterUserId,
    email: overrides.email ?? `invite-${randomUUID()}@example.com`,
    role: overrides.role ?? WORKSPACE_ROLE.MEMBER,
    tokenHash: overrides.tokenHash ?? `token-${randomUUID()}`,
    expiresAt: new Date("2026-12-31T00:00:00.000Z"),
    status: overrides.status ?? WORKSPACE_INVITATION_STATUS.PENDING,
  };
}

async function expectDbFailure(operation: () => Promise<unknown>) {
  await expect(operation()).rejects.toThrow();
}
