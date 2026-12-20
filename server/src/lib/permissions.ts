export type Role = 'owner' | 'manager' | 'staff';

export const PERMISSIONS = [
  'dashboard.view',
  'orders.read',
  'orders.create',
  'orders.update',
  'orders.cancel',
  'kds.view',
  'kds.update',
  'tables.read',
  'tables.write',
  'tables.operate',
  'reservations.read',
  'reservations.write',
  'menu.read',
  'menu.availability',
  'menu.write',
  'customers.read',
  'customers.write',
  'billing.read',
  'billing.process',
  'billing.refund',
  'reports.operational',
  'reports.financial',
  'staff.manage',
  'settings.read',
  'settings.write',
  'integrations.manage',
  'audit.read',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const OWNER: Permission[] = [...PERMISSIONS];

const MANAGER: Permission[] = [
  'dashboard.view',
  'orders.read',
  'orders.create',
  'orders.update',
  'orders.cancel',
  'kds.view',
  'kds.update',
  'tables.read',
  'tables.write',
  'tables.operate',
  'reservations.read',
  'reservations.write',
  'menu.read',
  'menu.availability',
  'customers.read',
  'customers.write',
  'billing.read',
  'billing.process',
  'reports.operational',
];

const STAFF: Permission[] = [
  'orders.read',
  'orders.create',
  'orders.update',
  'kds.view',
  'kds.update',
  'tables.read',
  'tables.operate',
  'menu.read',
  'billing.read',
  'billing.process',
];

/** Extra permissions an owner may grant to a staff account. */
export const STAFF_GRANTABLE: Permission[] = [
  'reservations.read',
  'reservations.write',
  'customers.read',
  'tables.write',
  'menu.availability',
];

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: OWNER,
  manager: MANAGER,
  staff: STAFF,
};

export function isRole(value: unknown): value is Role {
  return value === 'owner' || value === 'manager' || value === 'staff';
}

export function permissionsFor(role: Role, extra: string[] = []): Permission[] {
  const base = new Set<Permission>(ROLE_PERMISSIONS[role]);
  if (role === 'staff') {
    for (const permission of extra) {
      if ((STAFF_GRANTABLE as string[]).includes(permission)) {
        base.add(permission as Permission);
      }
    }
  }
  return [...base];
}

export function sanitizeExtraPermissions(role: Role, requested: string[] = []): Permission[] {
  if (role !== 'staff') return [];
  const allowed = new Set<string>(STAFF_GRANTABLE);
  return [...new Set(requested.filter((permission): permission is Permission => allowed.has(permission)))];
}

export function hasPermission(role: Role, extra: string[], permission: Permission): boolean {
  return permissionsFor(role, extra).includes(permission);
}
