import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  AdminRole,
  VendorRole,
  hasPermission,
  isAdminUser,
  isVendorUser,
  SecurityUserClaims,
} from '../index.js';

describe('Permissions & Authorization Policy Engine', () => {
  it('default-deny: unauthenticated user has zero permissions', () => {
    const claims = {} as SecurityUserClaims;
    assert.strictEqual(hasPermission(claims, 'crm:lead:read'), false);
    assert.strictEqual(isAdminUser(claims), false);
    assert.strictEqual(isVendorUser(claims), false);
  });

  it('vendor owner has commercial and engineering permissions, but NOT admin permissions', () => {
    const ownerClaims: SecurityUserClaims = {
      userId: 'usr-1',
      email: 'owner@vendor.com',
      roles: [VendorRole.VENDOR_OWNER],
      tenantId: 'org-vendor-1',
    };

    assert.strictEqual(hasPermission(ownerClaims, 'crm:lead:read'), true);
    assert.strictEqual(hasPermission(ownerClaims, 'engineering:sizing:simulate'), true);
    assert.strictEqual(hasPermission(ownerClaims, 'quotation:discount:approve_l2'), true);
    assert.strictEqual(hasPermission(ownerClaims, 'admin:vendor:approve'), false); // Cannot approve vendors!
    assert.strictEqual(isAdminUser(ownerClaims), false);
    assert.strictEqual(isVendorUser(ownerClaims), true);
  });

  it('sales executive cannot view sensitive procurement costs or profit margins', () => {
    const salesClaims: SecurityUserClaims = {
      userId: 'usr-2',
      email: 'sales@vendor.com',
      roles: [VendorRole.SALES_EXECUTIVE],
      tenantId: 'org-vendor-1',
    };

    assert.strictEqual(hasPermission(salesClaims, 'crm:lead:read'), true);
    assert.strictEqual(hasPermission(salesClaims, 'quotation:write'), true);
    assert.strictEqual(hasPermission(salesClaims, 'catalogue:cost:read'), false);
    assert.strictEqual(hasPermission(salesClaims, 'quotation:margin:read'), false);
    assert.strictEqual(hasPermission(salesClaims, 'quotation:discount:approve_l1'), false);
  });

  it('platform super admin can approve vendors and manage tenants, but is separated from vendor scope', () => {
    const adminClaims: SecurityUserClaims = {
      userId: 'adm-1',
      email: 'admin@aethra.in',
      roles: [AdminRole.PLATFORM_SUPER_ADMIN],
      mfaVerified: true,
    };

    assert.strictEqual(hasPermission(adminClaims, 'admin:vendor:approve'), true);
    assert.strictEqual(hasPermission(adminClaims, 'admin:security:manage'), true);
    assert.strictEqual(isAdminUser(adminClaims), true);
    assert.strictEqual(isVendorUser(adminClaims), false);
  });
});
