import { describe, it } from 'node:test';
import assert from 'node:assert';
import { app } from '../main.js';
import http from 'node:http';

function makeRequest(
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: any
): Promise<{ statusCode: number; body: any }> {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.listen(0, () => {
      const address = server.address() as any;
      const port = address.port;

      const req = http.request(
        {
          hostname: '127.0.0.1',
          port,
          path,
          method,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            server.close();
            try {
              const parsed = data ? JSON.parse(data) : {};
              resolve({ statusCode: res.statusCode || 500, body: parsed });
            } catch {
              resolve({ statusCode: res.statusCode || 500, body: data });
            }
          });
        }
      );

      req.on('error', (err) => {
        server.close();
        reject(err);
      });

      if (body) {
        req.write(JSON.stringify(body));
      }
      req.end();
    });
  });
}

describe('Central Backend API (:4000) & Multi-Tenant Security', () => {
  it('NEGATIVE SECURITY: Vendor role calling Admin API is rejected with 403 Forbidden', async () => {
    const res = await makeRequest('GET', '/api/v1/admin/vendors', {
      authorization: 'Bearer vendor-token',
      'x-user-roles': 'vendor_owner',
      'x-tenant-id': 'org-waaree-solar',
      'x-user-id': 'vendor-user-1',
    });

    assert.strictEqual(res.statusCode, 403);
    assert.strictEqual(res.body.title, 'Admin Access Required');
  });

  it('POSITIVE: Public vendor registration on aethra.in creates pending organization', async () => {
    const res = await makeRequest('POST', '/api/v1/vendors/register', {}, {
      legalEntityName: 'Adani Solar Projects Pvt Ltd',
      panNumber: 'AAACA9999P',
      gstin: '24AAACA9999P1Z3',
      businessCategory: 'solar_epc',
      contactEmail: 'epc@adanisolar.com',
      contactMobile: '9988776655',
      addressState: 'Gujarat',
      addressCity: 'Ahmedabad',
      documentUris: ['https://s3.aethra.in/adani/cert.pdf'],
    });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'PENDING_VERIFICATION');
  });

  it('NEGATIVE SECURITY: Fraudulent registration with mismatched PAN/GSTIN is rejected with 400', async () => {
    const res = await makeRequest('POST', '/api/v1/vendors/register', {}, {
      legalEntityName: 'Fake Solar Ltd',
      panNumber: 'ABCDE1234F',
      gstin: '24AAACA9999P1Z3', // Embedded PAN is AAACA9999P, mismatch with ABCDE1234F!
      businessCategory: 'solar_epc',
      contactEmail: 'fake@example.com',
      contactMobile: '9988776655',
      addressState: 'Gujarat',
      addressCity: 'Ahmedabad',
      documentUris: ['https://s3.aethra.in/fake/cert.pdf'],
    });

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.errors?.gstin);
  });

  it('POSITIVE: Admin can view pending vendors and approve with mandatory reason', async () => {
    const listRes = await makeRequest('GET', '/api/v1/admin/vendors', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_super_admin',
      'x-user-id': 'admin-super-1',
    });

    assert.strictEqual(listRes.statusCode, 200);
    assert.ok(listRes.body.count >= 3);

    // Approve Vikram Solar
    const reviewRes = await makeRequest(
      'POST',
      '/api/v1/admin/vendors/org-vikram-solar/review',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_super_admin',
        'x-user-id': 'admin-super-1',
      },
      {
        action: 'APPROVE',
        reason: 'Verified statutory GSTIN with Ministry and validated factory address.',
      }
    );

    assert.strictEqual(reviewRes.statusCode, 200);
    assert.strictEqual(reviewRes.body.data.status, 'APPROVED');
  });

  it('NEGATIVE SECURITY: Admin suspension requires dual approval', async () => {
    const res = await makeRequest(
      'POST',
      '/api/v1/admin/vendors/org-vikram-solar/review',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_super_admin',
        'x-user-id': 'admin-super-1',
      },
      {
        action: 'SUSPEND',
        reason: 'Safety breach on CEIG inspection',
        // missing dualApprovalSignerId
      }
    );

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.errors?.dualApprovalSignerId);
  });

  it('POSITIVE: Solar engineering feasibility computes accurate yield and savings', async () => {
    const res = await makeRequest(
      'POST',
      '/api/v1/engineering/simulate',
      {
        authorization: 'Bearer vendor-token',
        'x-user-roles': 'engineer',
        'x-tenant-id': 'org-tata-solar',
        'x-user-id': 'engineer-1',
      },
      {
        sanctionedLoadKw: 15,
        monthlyBillInr: 12000,
        averageTariffInrPerKwh: 8.5,
        usableRoofAreaSqFt: 1500,
      }
    );

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.recommendedCapacityKw <= 15);
  });

  it('POSITIVE: Quotation calculation applies statutory 13.80% GST', async () => {
    const res = await makeRequest(
      'POST',
      '/api/v1/quotations/calculate',
      {
        authorization: 'Bearer vendor-token',
        'x-user-roles': 'vendor_owner',
        'x-tenant-id': 'org-tata-solar',
        'x-user-id': 'owner-1',
      },
      {
        baseContractValueInr: 1000000,
        discountPercentage: 5.0,
      }
    );

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.data.discountedBaseInr, 950000);
    // 13.80% of 950,000 = 131,100
    assert.strictEqual(res.body.data.totalGstAmountInr, 131100);
  });

  // ============================================================================
  // PHASE 3: Public Website (:3000) Tests & Scenario 11 Verification
  // ============================================================================

  it('PHASE 3: Public enquiry endpoint receives and validates renewable solutions lead', async () => {
    const res = await makeRequest('POST', '/api/v1/enquiries', {}, {
      fullName: 'Vikramaditya Rao',
      email: 'v.rao@solarinvest.in',
      phone: '9845012345',
      companyName: 'Rao Logistics Hub',
      interestCategory: 'commercial_rooftop',
      estimatedMonthlyBillInr: 85000,
      state: 'Karnataka',
      message: 'Looking for 100kW rooftop solar EPC quotation with net-metering under BESCOM.',
    });

    assert.strictEqual(res.statusCode, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.enquiryId.startsWith('enq-'));
    assert.strictEqual(res.body.data.fullName, 'Vikramaditya Rao');
  });

  it('PHASE 3: Public enquiry validates phone and email format', async () => {
    const res = await makeRequest('POST', '/api/v1/enquiries', {}, {
      fullName: 'V',
      email: 'invalid-email',
      phone: '123', // invalid phone
      interestCategory: 'residential_solar',
      state: 'Maharashtra',
    });

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.errors?.email);
    assert.ok(res.body.errors?.phone);
  });

  it('PHASE 3: Simulated OTP dispatch and verification workflow', async () => {
    // 1. Send OTP
    const sendRes = await makeRequest('POST', '/api/v1/auth/otp/send', {}, {
      target: '9876543210',
      channel: 'SMS',
    });
    assert.strictEqual(sendRes.statusCode, 200);
    assert.strictEqual(sendRes.body.debugOtp, '123456');

    // 2. Verify with valid OTP
    const validVerify = await makeRequest('POST', '/api/v1/auth/otp/verify', {}, {
      target: '9876543210',
      code: '123456',
    });
    assert.strictEqual(validVerify.statusCode, 200);
    assert.strictEqual(validVerify.body.verified, true);

    // 3. Verify with invalid OTP
    const invalidVerify = await makeRequest('POST', '/api/v1/auth/otp/verify', {}, {
      target: '9876543210',
      code: '000000',
    });
    assert.strictEqual(invalidVerify.statusCode, 400);
    assert.strictEqual(invalidVerify.body.verified, false);
  });

  it('PHASE 3: Vendor status tracking lookup by PAN or Org ID', async () => {
    // Lookup by PAN (Waaree Energies: AAACW1234Q)
    const panRes = await makeRequest('GET', '/api/v1/vendors/status/AAACW1234Q');
    assert.strictEqual(panRes.statusCode, 200);
    assert.strictEqual(panRes.body.data.id, 'org-waaree-solar');
    assert.strictEqual(panRes.body.data.status, 'APPROVED');

    // Lookup by Org ID
    const orgRes = await makeRequest('GET', '/api/v1/vendors/status/org-waaree-solar');
    assert.strictEqual(orgRes.statusCode, 200);
    assert.strictEqual(orgRes.body.data.legalEntityName, 'Waaree Energies Limited');

    // Lookup unknown PAN
    const unknownRes = await makeRequest('GET', '/api/v1/vendors/status/ZZZZZ9999Z');
    assert.strictEqual(unknownRes.statusCode, 404);
  });

  it('PHASE 3: Vendor SSO rejects PENDING_VERIFICATION organization with 403', async () => {
    // Register a new organization which will be in PENDING_VERIFICATION status
    const regRes = await makeRequest('POST', '/api/v1/vendors/register', {}, {
      legalEntityName: 'Sunrise CleanTech Ltd',
      panNumber: 'AAACS8888P',
      gstin: '27AAACS8888P1Z5',
      businessCategory: 'solar_epc',
      contactEmail: 'founder@sunriseclean.in',
      contactMobile: '9123456789',
      addressState: 'Maharashtra',
      addressCity: 'Pune',
      documentUris: ['https://s3.aethra.in/sun/inc.pdf'],
    });
    assert.strictEqual(regRes.statusCode, 201);
    const newOrgId = regRes.body.data.id;

    // Now try vendor SSO login for this pending org
    const loginRes = await makeRequest('POST', '/api/v1/auth/vendor-login', {}, {
      email: 'founder@sunriseclean.in',
      password: 'SecurePassword123!',
      selectedOrganizationId: newOrgId,
    });

    assert.strictEqual(loginRes.statusCode, 403);
    assert.strictEqual(loginRes.body.code, 'ERR_ORG_PENDING_VERIFICATION');
  });

  it('PHASE 3: Vendor SSO rejects SUSPENDED organization with 403', async () => {
    // org-shakti-infra is pre-seeded with status: 'SUSPENDED'
    const loginRes = await makeRequest('POST', '/api/v1/auth/vendor-login', {}, {
      email: 'compliance@shakti.in',
      password: 'SecurePassword123!',
      selectedOrganizationId: 'org-shakti-infra',
    });

    assert.strictEqual(loginRes.statusCode, 403);
    assert.strictEqual(loginRes.body.code, 'ERR_ORG_SUSPENDED');
  });

  it('PHASE 3: Multi-organization user prompt (SELECT_ORGANIZATION) & workspace resolution', async () => {
    // 1. Initial login without selectedOrganizationId returns candidate orgs
    const multiRes = await makeRequest('POST', '/api/v1/auth/vendor-login', {}, {
      email: 'consultant@cleanenergy.in',
      password: 'SecurePassword123!',
    });

    assert.strictEqual(multiRes.statusCode, 200);
    assert.strictEqual(multiRes.body.status, 'SELECT_ORGANIZATION');
    assert.strictEqual(multiRes.body.organizations.length, 2);

    // 2. Select Tata Solar and proceed
    const selectRes = await makeRequest('POST', '/api/v1/auth/vendor-login', {}, {
      email: 'consultant@cleanenergy.in',
      password: 'SecurePassword123!',
      selectedOrganizationId: 'org-tata-solar',
    });

    assert.strictEqual(selectRes.statusCode, 200);
    assert.strictEqual(selectRes.body.success, true);
    assert.strictEqual(selectRes.body.organization.id, 'org-tata-solar');
    assert.strictEqual(selectRes.body.redirectUrl, 'http://localhost:3001');
    assert.ok(selectRes.body.sessionToken.startsWith('aethra_sso_'));
  });

  it('PHASE 3: Customer login authenticates via Consumer Number and Registered Mobile', async () => {
    const custRes = await makeRequest('POST', '/api/v1/auth/customer-login', {}, {
      consumerNumber: 'BESCOM-992381',
      mobile: '9845011223',
      otp: '123456',
    });

    assert.strictEqual(custRes.statusCode, 200);
    assert.strictEqual(custRes.body.success, true);
    assert.strictEqual(custRes.body.customerName, 'Suresh Narayanan');
    assert.strictEqual(custRes.body.systemCapacityKw, 9.9);
  });

  it('PHASE 3 & SCENARIO 11: Customer-safe viewer strictly strips subcontractor costs and margins', async () => {
    const res = await makeRequest('GET', '/api/v1/customer/projects/BESCOM-992381');

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);

    const projectData = res.body.data;
    assert.strictEqual(projectData.consumerNumber, 'BESCOM-992381');
    assert.strictEqual(projectData.customerName, 'Suresh Narayanan');
    assert.strictEqual(projectData.progressPercentage, 100);
    assert.strictEqual(projectData.telemetry.liveGenerationKw, 7.82);

    // CRITICAL SCENARIO 11 SECURITY CHECKS:
    // Subcontractor purchase costs, vendor gross margins, and private technician notes MUST BE UNDEFINED!
    assert.strictEqual(projectData.subcontractorCostInr, undefined);
    assert.strictEqual(projectData.grossMarginPercentage, undefined);
    assert.strictEqual(projectData.internalEngineeringNotes, undefined);
  });

  // ============================================================================
  // PHASE 4: Admin Portal (:3002) & Zero-Trust Governance Tests
  // ============================================================================

  it('PHASE 4: Admin login authenticates verified @aethra.in personnel with FIDO2 MFA', async () => {
    const res = await makeRequest('POST', '/api/v1/auth/admin-login', {}, {
      email: 'security@aethra.in',
      password: 'PlatformAdminPassword123!',
      mfaMethod: 'FIDO2_PASSKEY',
      mfaCredential: 'webauthn_passkey_sig_402',
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.sessionToken.startsWith('aethra_admin_'));
    assert.strictEqual(res.body.user.mfaVerified, true);
    assert.strictEqual(res.body.user.mfaMethod, 'FIDO2_PASSKEY');
    assert.strictEqual(res.body.user.roles[0], 'platform_security_admin');
    assert.strictEqual(res.body.user.sessionDurationMinutes, 15);
  });

  it('PHASE 4 NEGATIVE SECURITY: Non-admin email calling admin login is rejected with 400', async () => {
    const res = await makeRequest('POST', '/api/v1/auth/admin-login', {}, {
      email: 'hacker@external.com',
      password: 'Password123!',
      mfaMethod: 'FIDO2_PASSKEY',
    });

    assert.strictEqual(res.statusCode, 400);
    assert.ok(res.body.errors?.email);
  });

  it('PHASE 4: Admin can retrieve organizations with PostgreSQL RLS isolation status', async () => {
    const res = await makeRequest('GET', '/api/v1/admin/organizations', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_super_admin',
      'x-user-id': 'admin-super-01',
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.count >= 3);

    const waaree = res.body.data.find((o: any) => o.id === 'org-waaree-solar');
    assert.ok(waaree);
    assert.strictEqual(waaree.rlsStatus, 'ENFORCED');
    assert.strictEqual(waaree.dbSessionCommand, "SET LOCAL aethra.current_tenant_id = 'org-waaree-solar'");
  });

  it('PHASE 4: Admin can update organization metadata', async () => {
    const res = await makeRequest(
      'PATCH',
      '/api/v1/admin/organizations/org-waaree-solar',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_super_admin',
        'x-user-id': 'admin-super-01',
      },
      {
        tradeName: 'Waaree Clean Energies',
        addressCity: 'Mumbai HQ',
        reason: 'Statutory corporate name alignment',
      }
    );

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.data.tradeName, 'Waaree Clean Energies');
  });

  it('PHASE 4: Admin can view and update subscription quotas and module entitlements', async () => {
    // 1. View subscriptions
    const getRes = await makeRequest('GET', '/api/v1/admin/subscriptions', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_super_admin',
      'x-user-id': 'admin-super-01',
    });
    assert.strictEqual(getRes.statusCode, 200);
    assert.ok(getRes.body.plans.length >= 3);

    // 2. Update Tata Solar quota
    const patchRes = await makeRequest(
      'PATCH',
      '/api/v1/admin/subscriptions/org-tata-solar',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_super_admin',
        'x-user-id': 'admin-super-01',
      },
      {
        organizationId: 'org-tata-solar',
        planTier: 'utility',
        maxProjects: 600,
        userSeatQuota: 120,
        enabledModules: ['pre_sales', 'statutory_gst', 'inventory_scm', 'epc_gantt', 'asset_om', 'bess_iot', 'api_access'],
        reason: 'Enterprise contract expansion for 500MW solar park portfolio',
      }
    );

    assert.strictEqual(patchRes.statusCode, 200);
    assert.strictEqual(patchRes.body.data.userSeatQuota, 120);
    assert.strictEqual(patchRes.body.data.maxProjects, 600);
  });

  it('PHASE 4: Admin can view security alerts and revoke suspicious sessions', async () => {
    // 1. View security alerts
    const alertsRes = await makeRequest('GET', '/api/v1/admin/security/alerts', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_security_admin',
      'x-user-id': 'admin-sec-01',
    });
    assert.strictEqual(alertsRes.statusCode, 200);
    assert.ok(alertsRes.body.count >= 2);

    // 2. Revoke a session
    const revokeRes = await makeRequest(
      'POST',
      '/api/v1/admin/security/revoke-session',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_security_admin',
        'x-user-id': 'admin-sec-01',
      },
      {
        sessionId: 'sess-suspicious-99',
        reason: 'Unusual IP geofence variance detected',
      }
    );
    assert.strictEqual(revokeRes.statusCode, 200);
    assert.strictEqual(revokeRes.body.success, true);
  });

  it('PHASE 4: Support access grant enforces Zero Silent Impersonation laws', async () => {
    const grantRes = await makeRequest(
      'POST',
      '/api/v1/admin/support/access-grant',
      {
        authorization: 'Bearer admin-token',
        'x-user-roles': 'platform_support_officer',
        'x-user-id': 'admin-support-01',
      },
      {
        tenantId: 'org-waaree-solar',
        ticketId: 'SUP-99120',
        reason: 'Debugging 13.80% GST composite calculation discrepancy on export order.',
        durationMinutes: 45,
      }
    );

    assert.strictEqual(grantRes.statusCode, 201);
    assert.strictEqual(grantRes.body.success, true);
    assert.strictEqual(grantRes.body.data.tenantId, 'org-waaree-solar');
    assert.strictEqual(grantRes.body.data.status, 'ACTIVE');

    // Verify session in support sessions list
    const listRes = await makeRequest('GET', '/api/v1/admin/support/sessions', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_support_officer',
      'x-user-id': 'admin-support-01',
    });
    assert.strictEqual(listRes.statusCode, 200);
    assert.ok(listRes.body.data.some((s: any) => s.ticketId === 'SUP-99120'));
  });

  it('PHASE 4: Platform analytics overview returns live aggregated metrics', async () => {
    const res = await makeRequest('GET', '/api/v1/admin/analytics/overview', {
      authorization: 'Bearer admin-token',
      'x-user-roles': 'platform_super_admin',
      'x-user-id': 'admin-super-01',
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.vendors.totalRegistered >= 3);
    assert.ok(res.body.data.commercials.totalMrrInr > 0);
    assert.strictEqual(res.body.data.platformHealth.databaseRlsStatus, 'ENFORCED');
    assert.strictEqual(res.body.data.platformHealth.fido2HardwareMfaEnforced, true);
  });
});
