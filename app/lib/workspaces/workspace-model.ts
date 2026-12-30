export const WORKSPACE_TYPE = {
  PERSONAL: "PERSONAL",
  SHARED: "SHARED",
} as const;

export type WorkspaceType = (typeof WORKSPACE_TYPE)[keyof typeof WORKSPACE_TYPE];

export const WORKSPACE_TYPE_VALUES = [
  WORKSPACE_TYPE.PERSONAL,
  WORKSPACE_TYPE.SHARED,
] as const satisfies readonly WorkspaceType[];

export const WORKSPACE_ROLE = {
  OWNER: "OWNER",
  MEMBER: "MEMBER",
  VIEWER: "VIEWER",
} as const;

export type WorkspaceRole = (typeof WORKSPACE_ROLE)[keyof typeof WORKSPACE_ROLE];

export const WORKSPACE_ROLE_VALUES = [
  WORKSPACE_ROLE.OWNER,
  WORKSPACE_ROLE.MEMBER,
  WORKSPACE_ROLE.VIEWER,
] as const satisfies readonly WorkspaceRole[];

export const WORKSPACE_INVITATION_STATUS = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REVOKED: "REVOKED",
  EXPIRED: "EXPIRED",
} as const;

export type WorkspaceInvitationStatus =
  (typeof WORKSPACE_INVITATION_STATUS)[keyof typeof WORKSPACE_INVITATION_STATUS];

export const WORKSPACE_INVITATION_STATUS_VALUES = [
  WORKSPACE_INVITATION_STATUS.PENDING,
  WORKSPACE_INVITATION_STATUS.ACCEPTED,
  WORKSPACE_INVITATION_STATUS.REVOKED,
  WORKSPACE_INVITATION_STATUS.EXPIRED,
] as const satisfies readonly WorkspaceInvitationStatus[];

/**
 * Implemented workspace modules. Availability is independent of membership
 * and capabilities. Future financial modules are not registered here.
 */
export const WORKSPACE_MODULE = {
  RECEIPTS: "receipts",
} as const;

export type WorkspaceModule =
  (typeof WORKSPACE_MODULE)[keyof typeof WORKSPACE_MODULE];

export const IMPLEMENTED_WORKSPACE_MODULES = [
  WORKSPACE_MODULE.RECEIPTS,
] as const satisfies readonly WorkspaceModule[];

export const DEFAULT_ENABLED_WORKSPACE_MODULES = [
  WORKSPACE_MODULE.RECEIPTS,
] as const satisfies readonly WorkspaceModule[];

export function isWorkspaceType(value: string): value is WorkspaceType {
  return (WORKSPACE_TYPE_VALUES as readonly string[]).includes(value);
}

export function isWorkspaceRole(value: string): value is WorkspaceRole {
  return (WORKSPACE_ROLE_VALUES as readonly string[]).includes(value);
}

export function isWorkspaceInvitationStatus(
  value: string
): value is WorkspaceInvitationStatus {
  return (WORKSPACE_INVITATION_STATUS_VALUES as readonly string[]).includes(
    value
  );
}

export function isImplementedWorkspaceModule(
  value: string
): value is WorkspaceModule {
  return (IMPLEMENTED_WORKSPACE_MODULES as readonly string[]).includes(value);
}
