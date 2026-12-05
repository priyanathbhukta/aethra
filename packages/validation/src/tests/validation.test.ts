import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  validateVendorRegistration,
  validateAdminVendorReview,
  validatePublicEnquiry,
  validateVendorLogin,
  validateCustomerLogin,
  validateAdminLogin,
  validateSupportAccessGrant,
  validateSubscriptionPlanUpdate,
  VendorRegistrationInput,
} from '../index.js';

describe('Shared Validation Engine', () => {
  it('validates a correct Indian solar EPC vendor registration', () => {
    const input: VendorRegistrationInput = {
      legalEntityName: 'Tata Power Solar Systems Ltd',
      panNumber: 'AAACT2727Q',
      gstin: '29AAACT2727Q1Z5',
      businessCategory: 'solar_epc',
      contactEmail: 'contact@tatapowersolar.com',
      contactMobile: '9845012345',
      addressState: 'Karnataka',
      addressCity: 'Bangalore',
      documentUris: ['https://s3.ap-south-1.amazonaws.com/aethra-sec/gst_cert.pdf'],
    };

    const res = validateVendorRegistration(input);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.data?.panNumber, 'AAACT2727Q');
    assert.strictEqual(res.data?.gstin, '29AAACT2727Q1Z5');
  });

  it('rejects vendor registration when GSTIN embedded PAN does not match PAN number', () => {
    const input: VendorRegistrationInput = {
      legalEntityName: 'Fraud Solar Ltd',
      panNumber: 'ABCDE1234F',
      gstin: '29AAACT2727Q1Z5',
      businessCategory: 'solar_epc',
      contactEmail: 'fraud@example.com',
      contactMobile: '9845012345',
      addressState: 'Karnataka',
      addressCity: 'Bangalore',
      documentUris: ['doc.pdf'],
    };

    const res = validateVendorRegistration(input);
    assert.strictEqual(res.success, false);
    assert.ok(res.errors?.gstin);
  });

  it('rejects vendor registration without documents', () => {
    const input: VendorRegistrationInput = {
      legalEntityName: 'Incomplete Solar',
      panNumber: 'ABCDE1234F',
      businessCategory: 'solar_epc',
      contactEmail: 'info@incomplete.com',
      contactMobile: '9845012345',
      addressState: 'Karnataka',
      addressCity: 'Bangalore',
      documentUris: [],
    };

    const res = validateVendorRegistration(input);
    assert.strictEqual(res.success, false);
    assert.ok(res.errors?.documentUris);
  });

  it('enforces dual approval and reason on admin vendor suspension', () => {
    const singleAdminSuspension = validateAdminVendorReview({
      vendorId: 'org-123',
      action: 'SUSPEND',
      reason: 'Failed GST verification and non-compliance with CEIG',
      reviewedByAdminId: 'admin-1',
    });

    assert.strictEqual(singleAdminSuspension.success, false);
    assert.ok(singleAdminSuspension.errors?.dualApprovalSignerId);

    const dualAdminSuspension = validateAdminVendorReview({
      vendorId: 'org-123',
      action: 'SUSPEND',
      reason: 'Failed GST verification and non-compliance with CEIG',
      reviewedByAdminId: 'admin-1',
      dualApprovalSignerId: 'admin-security-lead',
    });

    assert.strictEqual(dualAdminSuspension.success, true);
  });

  it('validates public website enquiry form submissions (Phase 3)', () => {
    const validEnquiry = validatePublicEnquiry({
      fullName: 'Rahul Sharma',
      email: 'rahul@greentech.in',
      phone: '9876543210',
      state: 'Karnataka',
      interestCategory: 'commercial_industrial',
      message: 'Need 250 kWp rooftop solar for garment manufacturing unit.',
    });
    assert.strictEqual(validEnquiry.success, true);
    assert.strictEqual(validEnquiry.data?.phone, '9876543210');

    const invalidEnquiry = validatePublicEnquiry({
      fullName: '',
      email: 'invalid-email',
      phone: '123',
      state: '',
      interestCategory: 'other',
      message: 'hi',
    });
    assert.strictEqual(invalidEnquiry.success, false);
    assert.ok(invalidEnquiry.errors?.fullName);
    assert.ok(invalidEnquiry.errors?.email);
    assert.ok(invalidEnquiry.errors?.phone);
    assert.ok(invalidEnquiry.errors?.message);
  });

  it('validates vendor login credentials & 6-digit OTP formatting (Phase 3)', () => {
    const validLogin = validateVendorLogin({
      email: 'vendor@waaree.com',
      password: 'SecurePassword123!',
    });
    assert.strictEqual(validLogin.success, true);

    const invalidOtpLogin = validateVendorLogin({
      email: 'vendor@waaree.com',
      otp: '1234', // Needs 6 digits
    });
    assert.strictEqual(invalidOtpLogin.success, false);
    assert.ok(invalidOtpLogin.errors?.otp);
  });

  it('validates customer portal login by consumer number and phone (Phase 3)', () => {
    const validCustomer = validateCustomerLogin({
      consumerNumber: 'BESCOM-992381',
      mobile: '9845011223',
    });
    assert.strictEqual(validCustomer.success, true);
    assert.strictEqual(validCustomer.data?.consumerNumber, 'BESCOM-992381');

    const invalidCustomer = validateCustomerLogin({
      consumerNumber: '12', // Too short
      mobile: '12345',
    });
    assert.strictEqual(invalidCustomer.success, false);
    assert.ok(invalidCustomer.errors?.consumerNumber);
    assert.ok(invalidCustomer.errors?.mobile);
  });

  it('PHASE 4: enforces @aethra.in domain and hardware MFA for platform admins', () => {
    const validAdmin = validateAdminLogin({
      email: 'security-admin@aethra.in',
      mfaMethod: 'FIDO2_PASSKEY',
      password: 'PlatformAdminPassword!',
    });
    assert.strictEqual(validAdmin.success, true);

    const nonAdminEmail = validateAdminLogin({
      email: 'vendor-user@gmail.com',
      mfaMethod: 'FIDO2_PASSKEY',
    });
    assert.strictEqual(nonAdminEmail.success, false);
    assert.ok(nonAdminEmail.errors?.email);
  });

  it('PHASE 4: enforces Zero Silent Impersonation constraints on support access grants', () => {
    const validGrant = validateSupportAccessGrant({
      tenantId: 'org-waaree-solar',
      ticketId: 'SUP-4091',
      reason: 'Diagnosing solar inverter MQTT telemetry packet drops with customer engineer.',
      durationMinutes: 30,
      requestedByAdminId: 'admin-super-01',
    });
    assert.strictEqual(validGrant.success, true);
    assert.strictEqual(validGrant.data?.durationMinutes, 30);

    // Reject grant exceeding 60 minutes
    const excessiveDuration = validateSupportAccessGrant({
      tenantId: 'org-waaree-solar',
      ticketId: 'SUP-4091',
      reason: 'Diagnosing telemetry drops.',
      durationMinutes: 120, // Max is 60!
      requestedByAdminId: 'admin-super-01',
    });
    assert.strictEqual(excessiveDuration.success, false);
    assert.ok(excessiveDuration.errors?.durationMinutes);
  });

  it('PHASE 4: validates subscription plan and module quota assignments', () => {
    const validSub = validateSubscriptionPlanUpdate({
      organizationId: 'org-tata-solar',
      planTier: 'enterprise',
      maxProjects: 100,
      userSeatQuota: 30,
      enabledModules: ['pre_sales', 'statutory_gst', 'inventory_scm', 'epc_gantt', 'asset_om'],
    });
    assert.strictEqual(validSub.success, true);
    assert.strictEqual(validSub.data?.planTier, 'enterprise');

    const invalidSub = validateSubscriptionPlanUpdate({
      organizationId: 'org-tata-solar',
      planTier: 'invalid_plan' as any,
      maxProjects: 0,
      userSeatQuota: -5,
      enabledModules: [],
    });
    assert.strictEqual(invalidSub.success, false);
    assert.ok(invalidSub.errors?.planTier);
    assert.ok(invalidSub.errors?.maxProjects);
    assert.ok(invalidSub.errors?.userSeatQuota);
    assert.ok(invalidSub.errors?.enabledModules);
  });
});
