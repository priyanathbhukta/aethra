// ==============================================================================
// AETHRA — Central Permissions & Authorization Policy Engine
// Strictly enforcable RBAC / ABAC matrix across 3 Domains: Main, Vendor, Admin
// ==============================================================================

export enum AdminRole {
  PLATFORM_SUPER_ADMIN = 'platform_super_admin',
  PLATFORM_SECURITY_ADMIN = 'platform_security_admin',
  PLATFORM_OPERATIONS_ADMIN = 'platform_operations_admin',
  PLATFORM_SUPPORT_OFFICER = 'platform_support_officer',
  BILLING_ADMIN = 'billing_admin',
  READ_ONLY_AUDITOR = 'read_only_auditor',
}

export enum VendorRole {
  VENDOR_OWNER = 'vendor_owner',
  VENDOR_ADMIN = 'vendor_admin',
  SALES_MANAGER = 'sales_manager',
  SALES_EXECUTIVE = 'sales_executive',
  ENGINEERING_MANAGER = 'engineering_manager',
  ENGINEER = 'engineer',
  PROCUREMENT_MANAGER = 'procurement_manager',
  WAREHOUSE_MANAGER = 'warehouse_manager',
  FINANCE_MANAGER = 'finance_manager',
  PROJECT_MANAGER = 'project_manager',
  SITE_ENGINEER = 'site_engineer',
  SERVICE_MANAGER = 'service_manager',
  TECHNICIAN = 'technician',
  READ_ONLY = 'read_only',
}

export type AnyAethraRole = AdminRole | VendorRole;

export type Permission =
  // Platform Admin Permissions
  | 'admin:vendor:view'
  | 'admin:vendor:verify'
  | 'admin:vendor:approve'
  | 'admin:vendor:suspend'
  | 'admin:vendor:reinstate'
  | 'admin:org:manage'
  | 'admin:subscription:manage'
  | 'admin:security:view'
  | 'admin:security:manage'
  | 'admin:session:revoke'
  | 'admin:audit:view'
  | 'admin:analytics:view'
  | 'admin:support:access'
  | 'admin:support:ticket_manage'

  // Vendor CRM & Pre-Sales
  | 'crm:lead:read'
  | 'crm:lead:write'
  | 'crm:bill_ocr:run'

  // Solar Engineering & Estimation
  | 'engineering:sizing:simulate'
  | 'engineering:bom:generate'
  | 'engineering:mppt:match'
  | 'engineering:assumptions:edit'

  // Equipment Master Catalogue
  | 'catalogue:read'
  | 'catalogue:write'
  | 'catalogue:cost:read' // Sensitive supplier procurement costs

  // Statutory Commercials & Quotations
  | 'quotation:read'
  | 'quotation:write'
  | 'quotation:margin:read' // Sensitive profit margin view
  | 'quotation:discount:approve_l1' // Sales Manager (up to 10%)
  | 'quotation:discount:approve_l2' // Vendor Owner (>10%)
  | 'quotation:issue'
  | 'quotation:accept'

  // Supply Chain & Inventory
  | 'inventory:read'
  | 'inventory:adjust'
  | 'inventory:transfer'
  | 'inventory:serial:scan'
  | 'procurement:po:read'
  | 'procurement:po:write'
  | 'procurement:grn:verify'
  | 'procurement:costs:read' // Supplier cost masking

  // EPC Projects & Grid Interconnect
  | 'project:read'
  | 'project:write'
  | 'project:cpm:reschedule'
  | 'project:discom:manage'
  | 'project:ceig:verify'
  | 'project:handover:complete'

  // Asset O&M & Telemetry
  | 'service:amc:read'
  | 'service:amc:manage'
  | 'service:ticket:assign'
  | 'service:ticket:resolve'
  | 'telemetry:read'

  // Organization & Membership
  | 'org:profile:manage'
  | 'org:branch:manage'
  | 'org:warehouse:manage'
  | 'org:member:invite'
  | 'org:member:remove'
  | 'audit:read';

/**
 * Static Role-to-Permissions Mapping Matrix
 */
export const ROLE_PERMISSIONS: Record<AnyAethraRole, Permission[]> = {
  // --- ADMIN ROLES (Restricted to admin.aethra.in) ---
  [AdminRole.PLATFORM_SUPER_ADMIN]: [
    'admin:vendor:view',
    'admin:vendor:verify',
    'admin:vendor:approve',
    'admin:vendor:suspend',
    'admin:vendor:reinstate',
    'admin:org:manage',
    'admin:subscription:manage',
    'admin:security:view',
    'admin:security:manage',
    'admin:session:revoke',
    'admin:audit:view',
    'admin:analytics:view',
    'admin:support:access',
    'admin:support:ticket_manage',
    'audit:read',
  ],
  [AdminRole.PLATFORM_SECURITY_ADMIN]: [
    'admin:security:view',
    'admin:security:manage',
    'admin:session:revoke',
    'admin:audit:view',
    'admin:analytics:view',
    'audit:read',
  ],
  [AdminRole.PLATFORM_OPERATIONS_ADMIN]: [
    'admin:vendor:view',
    'admin:vendor:verify',
    'admin:vendor:approve',
    'admin:vendor:suspend',
    'admin:org:manage',
    'admin:analytics:view',
    'admin:support:ticket_manage',
  ],
  [AdminRole.PLATFORM_SUPPORT_OFFICER]: [
    'admin:vendor:view',
    'admin:support:access',
    'admin:support:ticket_manage',
  ],
  [AdminRole.BILLING_ADMIN]: [
    'admin:subscription:manage',
    'admin:analytics:view',
    'admin:vendor:view',
  ],
  [AdminRole.READ_ONLY_AUDITOR]: [
    'admin:audit:view',
    'admin:analytics:view',
    'audit:read',
  ],

  // --- VENDOR ROLES (Restricted to vendor.aethra.in) ---
  [VendorRole.VENDOR_OWNER]: [
    'crm:lead:read', 'crm:lead:write', 'crm:bill_ocr:run',
    'engineering:sizing:simulate', 'engineering:bom:generate', 'engineering:mppt:match', 'engineering:assumptions:edit',
    'catalogue:read', 'catalogue:write', 'catalogue:cost:read',
    'quotation:read', 'quotation:write', 'quotation:margin:read',
    'quotation:discount:approve_l1', 'quotation:discount:approve_l2', 'quotation:issue', 'quotation:accept',
    'inventory:read', 'inventory:adjust', 'inventory:transfer', 'inventory:serial:scan',
    'procurement:po:read', 'procurement:po:write', 'procurement:grn:verify', 'procurement:costs:read',
    'project:read', 'project:write', 'project:cpm:reschedule', 'project:discom:manage', 'project:ceig:verify', 'project:handover:complete',
    'service:amc:read', 'service:amc:manage', 'service:ticket:assign', 'service:ticket:resolve', 'telemetry:read',
    'org:profile:manage', 'org:branch:manage', 'org:warehouse:manage', 'org:member:invite', 'org:member:remove',
    'audit:read',
  ],
  [VendorRole.VENDOR_ADMIN]: [
    'crm:lead:read', 'crm:lead:write', 'crm:bill_ocr:run',
    'engineering:sizing:simulate', 'engineering:bom:generate', 'engineering:mppt:match',
    'catalogue:read', 'catalogue:write',
    'quotation:read', 'quotation:write', 'quotation:issue',
    'inventory:read', 'inventory:transfer', 'inventory:serial:scan',
    'procurement:po:read', 'procurement:po:write', 'procurement:grn:verify',
    'project:read', 'project:write', 'project:discom:manage', 'project:ceig:verify',
    'service:amc:read', 'service:amc:manage', 'service:ticket:assign', 'service:ticket:resolve', 'telemetry:read',
    'org:profile:manage', 'org:branch:manage', 'org:warehouse:manage', 'org:member:invite',
    'audit:read',
  ],
  [VendorRole.SALES_MANAGER]: [
    'crm:lead:read', 'crm:lead:write', 'crm:bill_ocr:run',
    'engineering:sizing:simulate', 'engineering:bom:generate',
    'catalogue:read',
    'quotation:read', 'quotation:write', 'quotation:issue', 'quotation:discount:approve_l1',
    'project:read',
  ],
  [VendorRole.SALES_EXECUTIVE]: [
    'crm:lead:read', 'crm:lead:write', 'crm:bill_ocr:run',
    'engineering:sizing:simulate', 'engineering:bom:generate',
    'catalogue:read',
    'quotation:read', 'quotation:write',
  ],
  [VendorRole.ENGINEERING_MANAGER]: [
    'engineering:sizing:simulate', 'engineering:bom:generate', 'engineering:mppt:match', 'engineering:assumptions:edit',
    'catalogue:read', 'catalogue:write',
    'project:read', 'project:write', 'project:discom:manage', 'project:ceig:verify',
  ],
  [VendorRole.ENGINEER]: [
    'engineering:sizing:simulate', 'engineering:bom:generate', 'engineering:mppt:match',
    'catalogue:read',
    'project:read', 'project:discom:manage', 'project:ceig:verify',
  ],
  [VendorRole.PROCUREMENT_MANAGER]: [
    'catalogue:read', 'catalogue:write', 'catalogue:cost:read',
    'procurement:po:read', 'procurement:po:write', 'procurement:grn:verify', 'procurement:costs:read',
    'inventory:read', 'inventory:adjust', 'inventory:transfer',
  ],
  [VendorRole.WAREHOUSE_MANAGER]: [
    'inventory:read', 'inventory:adjust', 'inventory:transfer', 'inventory:serial:scan',
    'procurement:grn:verify',
  ],
  [VendorRole.FINANCE_MANAGER]: [
    'quotation:read', 'quotation:margin:read',
    'procurement:po:read', 'procurement:costs:read',
    'catalogue:cost:read', 'audit:read',
  ],
  [VendorRole.PROJECT_MANAGER]: [
    'project:read', 'project:write', 'project:cpm:reschedule', 'project:discom:manage', 'project:ceig:verify', 'project:handover:complete',
    'inventory:read', 'inventory:serial:scan', 'telemetry:read',
  ],
  [VendorRole.SITE_ENGINEER]: [
    'project:read', 'project:write', 'project:discom:manage', 'project:ceig:verify', 'inventory:serial:scan',
  ],
  [VendorRole.SERVICE_MANAGER]: [
    'service:amc:read', 'service:amc:manage', 'service:ticket:assign', 'service:ticket:resolve', 'telemetry:read',
  ],
  [VendorRole.TECHNICIAN]: [
    'service:ticket:resolve', 'inventory:serial:scan', 'telemetry:read',
  ],
  [VendorRole.READ_ONLY]: [
    'crm:lead:read', 'quotation:read', 'project:read', 'catalogue:read', 'service:amc:read',
  ],
};

export interface SecurityUserClaims {
  userId: string;
  email: string;
  roles: AnyAethraRole[];
  tenantId?: string; // Must be present for vendor roles; null/empty for admin roles
  branchIds?: string[];
  warehouseIds?: string[];
  projectIds?: string[];
  mfaVerified?: boolean;
}

/**
 * Checks whether a user holds a specific permission.
 * Default-Deny rule: returns false unless an explicit role matches.
 */
export function hasPermission(
  claims: SecurityUserClaims,
  requiredPermission: Permission
): boolean {
  if (!claims || !claims.roles || claims.roles.length === 0) {
    return false;
  }

  return claims.roles.some((role) => {
    const permissions = ROLE_PERMISSIONS[role];
    return permissions ? permissions.includes(requiredPermission) : false;
  });
}

/**
 * Enforces admin boundary check.
 * Vendor roles CANNOT access admin domain, even if requested.
 */
export function isAdminUser(claims: SecurityUserClaims): boolean {
  if (!claims || !claims.roles) return false;
  const adminRoleValues = Object.values(AdminRole) as string[];
  return claims.roles.some((r) => adminRoleValues.includes(r));
}

/**
 * Enforces vendor boundary check.
 */
export function isVendorUser(claims: SecurityUserClaims): boolean {
  if (!claims || !claims.roles) return false;
  const vendorRoleValues = Object.values(VendorRole) as string[];
  return claims.roles.some((r) => vendorRoleValues.includes(r));
}
