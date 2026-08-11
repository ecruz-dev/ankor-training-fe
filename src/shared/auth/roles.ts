/** Profile / app-facing roles used by nav and soft UI gates. */
const ROLES = ['admin', 'coach', 'athlete', 'parent', 'sys-admin'] as const;
export type Role = (typeof ROLES)[number];

/** Organization membership roles (matches BE `org_memberships.role`). */
export const ORG_ROLES = [
  'owner',
  'admin',
  'coach',
  'staff',
  'athlete',
  'parent',
  'viewer',
] as const;

type RolesData = {
  role?: string | null;
  org_role?: string | null;
};

export type OrgRole = (typeof ORG_ROLES)[number];

/** @deprecated Prefer `OrgRole`. Kept for settings managed-user call sites. */
export type ManagedOrgRole = OrgRole;

export const parseRole = (value?: string | null): Role | null => {
  if (!value) return null;
  const normalized = (value ?? '').trim().toLowerCase();
  return isRole(normalized) ? normalized : null;
};

export const isRole = (value?: string | null): value is Role => {
  if (!value) return false;

  return ROLES.map((role): string => role).includes(value);
};

export const isOrgRole = (value?: string | null): value is OrgRole => {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return (ORG_ROLES as readonly string[]).includes(normalized);
};

export const parseOrgRole = (value?: string | null): OrgRole | null => {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  return isOrgRole(normalized) ? normalized : null;
};

export const useRole = (data?: RolesData | null) => {
  const role = parseRole(data?.role);
  const orgRole = parseOrgRole(data?.org_role);
  const isAdmin = orgRole === 'admin';
  const isCoach = orgRole === 'coach';
  const isAthlete = orgRole === 'athlete';
  const isParent = orgRole === 'parent';
  const isSysAdmin = role === 'sys-admin';
  const isOwner = orgRole === 'owner';
  const isAnyAdmin = isAdmin || isSysAdmin || isOwner;

  return { role, orgRole, isAdmin, isCoach, isAthlete, isParent, isSysAdmin, isAnyAdmin };
};

const checkRoles = (data: RolesData | null | undefined, roles: (OrgRole | Role)[]): boolean => {
  if (!data) return false;

  if (roles.includes('sys-admin') && parseRole(data?.role) === 'sys-admin') return true;

  const parsedOrgRole = parseOrgRole(data?.org_role);
  return !!parsedOrgRole && roles.includes(parsedOrgRole);
};

export const isAnyAdmin = (data?: RolesData | null) => {
  return checkRoles(data, ['admin', 'owner', 'sys-admin']);
};

export const isCoachOrAnyAdmin = (data?: RolesData | null) => {
  return checkRoles(data, ['coach', 'admin', 'owner', 'sys-admin']);
};
