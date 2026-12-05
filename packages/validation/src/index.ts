// ==============================================================================
// AETHRA — Shared Input Validation & Schema Engine
// Pure functional validators for Indian statutory identifiers & domain entities
// ==============================================================================

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
}

// ------------------------------------------------------------------------------
// Indian Statutory Format Regex Patterns
// ------------------------------------------------------------------------------
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const CONSUMER_NO_REGEX = /^[A-Za-z0-9\-\/]{6,20}$/;

// ------------------------------------------------------------------------------
// 1. Vendor Registration Validation (Application A)
// ------------------------------------------------------------------------------

export interface VendorRegistrationInput {
  legalEntityName: string;
  tradeName?: string;
  panNumber: string;
  gstin?: string;
  businessCategory: string;
  contactEmail: string;
  contactMobile: string;
  addressState: string;
  addressCity: string;
  documentUris: string[];
}

export function validateVendorRegistration(
  input: VendorRegistrationInput
): ValidationResult<VendorRegistrationInput> {
  const errors: Record<string, string> = {};

  if (!input.legalEntityName || input.legalEntityName.trim().length < 3) {
    errors.legalEntityName = 'Legal entity name must be at least 3 characters long.';
  }

  if (!input.panNumber || !PAN_REGEX.test(input.panNumber.trim().toUpperCase())) {
    errors.panNumber = 'Invalid Indian PAN format (e.g. ABCDE1234F).';
  }

  if (input.gstin && input.gstin.trim().length > 0) {
    const formattedGstin = input.gstin.trim().toUpperCase();
    if (!GSTIN_REGEX.test(formattedGstin)) {
      errors.gstin = 'Invalid Indian GSTIN format (15 alphanumeric characters).';
    } else {
      // Cross-check PAN embedded in GSTIN (chars 3 to 12)
      const embeddedPan = formattedGstin.slice(2, 12);
      if (input.panNumber && embeddedPan !== input.panNumber.trim().toUpperCase()) {
        errors.gstin = 'GSTIN embedded PAN does not match the provided PAN number.';
      }
    }
  }

  if (!input.contactEmail || !EMAIL_REGEX.test(input.contactEmail.trim())) {
    errors.contactEmail = 'A valid business email address is required.';
  }

  if (!input.contactMobile || !INDIAN_MOBILE_REGEX.test(input.contactMobile.trim().replace(/^\+91/, ''))) {
    errors.contactMobile = 'A valid 10-digit Indian mobile number is required.';
  }

  if (!input.businessCategory || input.businessCategory.trim().length === 0) {
    errors.businessCategory = 'Business category selection is required.';
  }

  if (!input.addressState || input.addressState.trim().length === 0) {
    errors.addressState = 'Registered address state is required.';
  }

  if (!input.documentUris || input.documentUris.length === 0) {
    errors.documentUris = 'At least one verification document (GST certificate or PAN copy) is required.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      panNumber: input.panNumber.trim().toUpperCase(),
      gstin: input.gstin ? input.gstin.trim().toUpperCase() : undefined,
      contactEmail: input.contactEmail.trim().toLowerCase(),
      contactMobile: input.contactMobile.trim().replace(/^\+91/, ''),
    },
  };
}

// ------------------------------------------------------------------------------
// 2. Admin Vendor Verification / Status Change Validation (Application C)
// ------------------------------------------------------------------------------

export interface AdminVendorReviewInput {
  vendorId: string;
  action: 'APPROVE' | 'REJECT' | 'REQUEST_MORE_DOCS' | 'SUSPEND' | 'REINSTATE';
  reason: string;
  reviewedByAdminId: string;
  dualApprovalSignerId?: string; // Required for suspension and reinstatement
}

export function validateAdminVendorReview(
  input: AdminVendorReviewInput
): ValidationResult<AdminVendorReviewInput> {
  const errors: Record<string, string> = {};

  if (!input.vendorId || input.vendorId.trim().length === 0) {
    errors.vendorId = 'Vendor ID is required.';
  }

  if (!['APPROVE', 'REJECT', 'REQUEST_MORE_DOCS', 'SUSPEND', 'REINSTATE'].includes(input.action)) {
    errors.action = 'Invalid administrative review action.';
  }

  if (!input.reason || input.reason.trim().length < 10) {
    errors.reason = 'A structured mandatory reason (minimum 10 characters) must be recorded for audit.';
  }

  if (!input.reviewedByAdminId || input.reviewedByAdminId.trim().length === 0) {
    errors.reviewedByAdminId = 'Authenticated Admin ID is required.';
  }

  // Critical action: SUSPEND requires dual approval sign-off
  if (input.action === 'SUSPEND' && (!input.dualApprovalSignerId || input.dualApprovalSignerId.trim().length === 0)) {
    errors.dualApprovalSignerId = 'Organization suspension requires dual platform administrator sign-off.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: input };
}

// ------------------------------------------------------------------------------
// 3. Public Enquiry Validation (Application A)
// ------------------------------------------------------------------------------

export interface PublicEnquiryInput {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  interestCategory: 'residential_rooftop' | 'commercial_industrial' | 'utility_solar' | 'vendor_partnership' | 'other';
  message: string;
}

export function validatePublicEnquiry(
  input: PublicEnquiryInput
): ValidationResult<PublicEnquiryInput> {
  const errors: Record<string, string> = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters long.';
  }

  if (!input.email || !EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'A valid email address is required.';
  }

  if (!input.phone || !INDIAN_MOBILE_REGEX.test(input.phone.trim().replace(/^\+91/, ''))) {
    errors.phone = 'A valid 10-digit Indian phone number is required.';
  }

  if (!input.state || input.state.trim().length === 0) {
    errors.state = 'Please select your state.';
  }

  if (!input.message || input.message.trim().length < 5) {
    errors.message = 'Please provide a message describing your requirement (minimum 5 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim().replace(/^\+91/, ''),
      message: input.message.trim(),
    },
  };
}

// ------------------------------------------------------------------------------
// 4. Vendor Login Validation (SSO Gateway)
// ------------------------------------------------------------------------------

export interface VendorLoginInput {
  email: string;
  password?: string;
  otp?: string;
  selectedOrganizationId?: string;
}

export function validateVendorLogin(
  input: VendorLoginInput
): ValidationResult<VendorLoginInput> {
  const errors: Record<string, string> = {};

  if (!input.email || !EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'A valid email address is required.';
  }

  if (!input.password && !input.otp) {
    errors.auth = 'Password or one-time passcode (OTP) is required.';
  }

  if (input.otp && !/^\d{6}$/.test(input.otp.trim())) {
    errors.otp = 'OTP must be a 6-digit numeric code.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      email: input.email.trim().toLowerCase(),
      otp: input.otp ? input.otp.trim() : undefined,
    },
  };
}

// ------------------------------------------------------------------------------
// 5. Customer Login & Invitation Validation (Scenario 11)
// ------------------------------------------------------------------------------

export interface CustomerLoginInput {
  consumerNumber: string;
  mobile: string;
  otp?: string;
}

export function validateCustomerLogin(
  input: CustomerLoginInput
): ValidationResult<CustomerLoginInput> {
  const errors: Record<string, string> = {};

  if (!input.consumerNumber || !CONSUMER_NO_REGEX.test(input.consumerNumber.trim())) {
    errors.consumerNumber = 'Valid electricity consumer account number is required (6-20 alphanumeric characters).';
  }

  if (!input.mobile || !INDIAN_MOBILE_REGEX.test(input.mobile.trim().replace(/^\+91/, ''))) {
    errors.mobile = 'A valid registered 10-digit mobile number is required.';
  }

  if (input.otp && !/^\d{6}$/.test(input.otp.trim())) {
    errors.otp = 'OTP must be a 6-digit code.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      consumerNumber: input.consumerNumber.trim().toUpperCase(),
      mobile: input.mobile.trim().replace(/^\+91/, ''),
    },
  };
}

// ------------------------------------------------------------------------------
// 6. Admin Authentication & Step-Up Security Validation (Phase 4)
// ------------------------------------------------------------------------------

export interface AdminLoginInput {
  email: string;
  password?: string;
  mfaMethod: 'FIDO2_PASSKEY' | 'HARDWARE_KEY' | 'TOTP';
  mfaCredential?: string;
}

export function validateAdminLogin(
  input: AdminLoginInput
): ValidationResult<AdminLoginInput> {
  const errors: Record<string, string> = {};

  if (!input.email || !EMAIL_REGEX.test(input.email.trim())) {
    errors.email = 'Valid administrative email address is required.';
  } else if (!input.email.trim().toLowerCase().endsWith('@aethra.in')) {
    errors.email = 'Admin console is restricted to verified @aethra.in platform personnel.';
  }

  if (!input.mfaMethod || !['FIDO2_PASSKEY', 'HARDWARE_KEY', 'TOTP'].includes(input.mfaMethod)) {
    errors.mfaMethod = 'Phishing-resistant MFA (FIDO2 Passkey or Hardware Key) is required for platform administrators.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      email: input.email.trim().toLowerCase(),
    },
  };
}

// ------------------------------------------------------------------------------
// 7. Time-Limited Support Access Grant Validation (Phase 4 Zero Silent Impersonation)
// ------------------------------------------------------------------------------

export interface SupportAccessGrantInput {
  tenantId: string;
  ticketId: string;
  reason: string;
  durationMinutes: number;
  requestedByAdminId: string;
}

export function validateSupportAccessGrant(
  input: SupportAccessGrantInput
): ValidationResult<SupportAccessGrantInput> {
  const errors: Record<string, string> = {};

  if (!input.tenantId || input.tenantId.trim().length === 0) {
    errors.tenantId = 'Target tenant organization ID is required.';
  }

  if (!input.ticketId || !input.ticketId.trim().startsWith('SUP-')) {
    errors.ticketId = 'Valid customer support ticket ID (e.g. SUP-10492) is required.';
  }

  if (!input.reason || input.reason.trim().length < 15) {
    errors.reason = 'Structured justification reason must be at least 15 characters long.';
  }

  if (!input.durationMinutes || input.durationMinutes < 5 || input.durationMinutes > 60) {
    errors.durationMinutes = 'Support access duration must be between 5 and 60 minutes.';
  }

  if (!input.requestedByAdminId || input.requestedByAdminId.trim().length === 0) {
    errors.requestedByAdminId = 'Authenticated platform administrator ID is required.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      ...input,
      tenantId: input.tenantId.trim(),
      ticketId: input.ticketId.trim().toUpperCase(),
      reason: input.reason.trim(),
    },
  };
}

// ------------------------------------------------------------------------------
// 8. Subscription Plan & Entitlements Update Validation (Phase 4)
// ------------------------------------------------------------------------------

export interface SubscriptionPlanUpdateInput {
  organizationId: string;
  planTier: 'starter' | 'enterprise' | 'utility';
  maxProjects: number;
  userSeatQuota: number;
  enabledModules: string[];
}

export function validateSubscriptionPlanUpdate(
  input: SubscriptionPlanUpdateInput
): ValidationResult<SubscriptionPlanUpdateInput> {
  const errors: Record<string, string> = {};

  if (!input.organizationId || input.organizationId.trim().length === 0) {
    errors.organizationId = 'Target organization ID is required.';
  }

  if (!['starter', 'enterprise', 'utility'].includes(input.planTier)) {
    errors.planTier = 'Plan tier must be one of: starter, enterprise, utility.';
  }

  if (typeof input.maxProjects !== 'number' || input.maxProjects < 1) {
    errors.maxProjects = 'Maximum active projects quota must be at least 1.';
  }

  if (typeof input.userSeatQuota !== 'number' || input.userSeatQuota < 1) {
    errors.userSeatQuota = 'User seat quota must be at least 1.';
  }

  if (!Array.isArray(input.enabledModules) || input.enabledModules.length === 0) {
    errors.enabledModules = 'At least one business module must be enabled.';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return { success: true, data: input };
}
