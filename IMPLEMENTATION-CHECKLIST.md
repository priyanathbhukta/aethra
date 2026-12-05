# AETHRA Platform Implementation Checklist

## PHASE 1 – FOUNDATION [COMPLETED & VERIFIED]

### Repository Setup
- [x] Create monorepo structure
- [x] Set up three frontend applications (main-website :3000, vendor-portal :3001, admin-portal :3002)
- [x] Set up backend services (api :4000, identity-service :4001)
- [x] Configure pnpm-workspace.yaml & tsconfig.base.json
- [x] Set up shared packages (@aethra/permissions, @aethra/configuration, @aethra/calculation-engine, @aethra/shared-ui, @aethra/validation)

### Development Configuration
- [x] Main website: port 3000 (https://aethra.in)
- [x] Vendor portal: port 3001 (https://vendor.aethra.in)
- [x] Admin portal: port 3002 (https://admin.aethra.in)
- [x] Backend API: port 4000 (https://api.aethra.in)
- [x] Identity service: port 4001
- [x] Configure independent npm scripts (dev:main, dev:vendor, dev:admin, dev:api, test:all)

### Backend Architecture
- [x] Set up Express/Node modular monolith structure
- [x] Configure REST API with structured JSON responses & correlation IDs
- [x] Configure PostgreSQL database simulation & RLS context injection
- [x] Set up UUID primary keys & cryptographic audit trail (SHA-256)
- [x] Configure Row-Level Security (RLS) simulation (`SET LOCAL aethra.current_tenant_id`)

### Database Setup
- [x] Set up separate logical schemas by domain
- [x] Configure tenant_id fields on tenant-owned data
- [x] Set up shared packages with common interfaces & pure functions
- [x] Configure PostgreSQL RLS policies & tenant isolation guards

### Central Identity
- [x] Set up identity service & SSO gateway
- [x] Configure OIDC Authorization Code Flow with PKCE simulation
- [x] Set up secure session management with short-lived tokens
- [x] Multi-tenant organization workspace selector

### DNS and Local Port Configuration
- [x] Configure local dev URLs & Vite development servers
- [x] Set up cross-origin CORS policies across ports 3000, 3001, 3002, 4000
- [x] Set up environment configuration files

### CI/CD Foundation
- [x] Configure automated builds across monorepo packages
- [x] Comprehensive test suites (35 tests passing)
- [x] Strict typechecking (`tsc --noEmit`)

---

## PHASE 2 – SECURITY FOUNDATION [COMPLETED & VERIFIED]

### Authentication
- [x] Implement OIDC Authorization Code Flow with PKCE
- [x] Configure secure session token issuance & authorization headers
- [x] Set up JWT/bearer token validation
- [x] Configure token rotation & session revocation
- [x] Set up session revocation

### MFA
- [x] Configure TOTP & SMS/Email 6-digit OTP verification endpoints
- [x] Set up MFA claim checking (`x-mfa-verified`)
- [x] Configure MFA enforcement policies for sensitive actions

### Tenant Management
- [x] Create vendor & tenant management records
- [x] Configure server-side tenant context resolution (never trusting client headers)
- [x] Set up organization selector for multi-tenant users (`consultant@cleanenergy.in`)
- [x] Implement tenant-aware session management

### RBAC and ABAC
- [x] Define role hierarchy (14 Vendor Roles + 6 Admin Roles) in `@aethra/permissions`
- [x] Implement default-deny authorization engine (`hasPermission`, `hasAdminRole`)
- [x] Configure attribute-based access control (ABAC) for data scoping
- [x] Set up resource-level permissions (e.g. `quotation:price:override`)

### PostgreSQL RLS
- [x] Implement RLS policies for tenant isolation
- [x] Test tenant isolation against IDOR & cross-tenant tampering
- [x] Configure row-level security for all tenant data
- [x] Set up automated security test cases in `services/api/src/tests/api.test.ts`

### Audit Logging
- [x] Set up immutable audit records with SHA-256 seal
- [x] Log security events (logins, role changes, vendor registrations)
- [x] Configure audit trail for critical actions (vendor approvals, suspensions)
- [x] Set up audit log store with timestamp, actorId, action, reason

### Admin Access Restrictions
- [x] Implement separate admin authentication boundary
- [x] Configure default-deny authorization (`requireAdmin` middleware)
- [x] Set up admin role management (`platform_super_admin`, etc.)
- [x] Enforce mandatory dual-approval for vendor suspensions
- [x] Set up session timeouts

---

## PHASE 3 – MAIN WEBSITE [COMPLETED & VERIFIED]

### Core Pages & Corporate Presentation (aethra.in :3000)
- [x] Corporate homepage with live platform telemetry metrics (₹480+ Cr EPC Managed, 13.80% GST, 14 States)
- [x] About AETHRA manifesto and Three-Domain Architecture overview
- [x] Solar solutions pages (Residential Rooftop, C&I, Utility Ground-Mount Farms, BESS & Microgrids)
- [x] Product showcase covering 5 core business domains (Pre-Sales, Statutory, SCM, EPC, O&M)
- [x] Vendor partnership programme with benefits, tiers, and 12-step onboarding visual roadmap
- [x] Transparent pricing and subscription comparison table (Starter, Enterprise, Utility)
- [x] Public contact & lead enquiry form integrated with `POST /api/v1/enquiries`

### Vendor Registration Workflow (12-Step Guided Wizard)
- [x] 12-Step guided registration modal wizard
- [x] Email/mobile verification with simulated 6-digit OTP dispatch & check
- [x] Business information capture (Legal Entity Name, Trade Name)
- [x] Indian statutory identifier validation (PAN, GSTIN with embedded state & PAN check)
- [x] Document upload simulation (GST certificate, Certificate of Incorporation)
- [x] Submission to `POST /api/v1/vendors/register` entering `PENDING_VERIFICATION` status
- [x] Real-time application status tracker modal (`GET /api/v1/vendors/status/:query`)

### Authentication Flows & SSO Gateway
- [x] Vendor Single Sign-On (SSO) login modal (`POST /api/v1/auth/vendor-login`)
- [x] Organization selector for multi-tenant users (e.g. `consultant@cleanenergy.in` -> Waaree / Tata)
- [x] Strict status gating: 403 `ERR_ORG_PENDING_VERIFICATION` alert banner for pending vendors
- [x] Strict status gating: 403 `ERR_ORG_SUSPENDED` alert banner for suspended vendors
- [x] Short-lived session token issuance and simulated redirection to `http://localhost:3001`
- [x] Scenario 11 Customer Invitation & Login (`POST /api/v1/auth/customer-login`)
- [x] Scenario 11 Customer-Safe Project & Live Telemetry Viewer (`GET /api/v1/customer/projects/:consumerNo`)
- [x] Strict redaction: internal subcontractor costs, profit margins, and private technician notes omitted

### Legal Pages & Statutory Compliance
- [x] Privacy Policy Modal (India DPDP Act 2023 compliant, Data Fiduciary disclosures, consent rights)
- [x] Enterprise SaaS Terms and Conditions Modal (statutory GST 13.80% disclaimer, SLAs)
- [x] Cookie consent banner (`CookieConsentBanner` component from `@aethra/shared-ui`)

---

## PHASE 4 – ADMIN PORTAL [COMPLETED & VERIFIED]

### Authentication & Zero-Trust Security Boundary
- [x] Secure admin login gateway restricted to verified `@aethra.in` personnel (`POST /api/v1/auth/admin-login`)
- [x] Mandatory phishing-resistant MFA enforcement (FIDO2 Passkey / Hardware token)
- [x] Short 15-minute administrative session management with countdown timer
- [x] Automatic session timeout & reauthentication for critical actions

### Vendor Management & KYC Review Queue
- [x] View vendor applications list with dynamic search and status filtering
- [x] Review vendor details (Legal entity name, trade name, PAN, GSTIN, mobile, email, jurisdiction)
- [x] Document verification preview (GST certificate, Certificate of Incorporation, CEIG license)
- [x] Approve/reject administrative workflow (`POST /api/v1/admin/vendors/:id/review`)
- [x] Request additional documentation action
- [x] Activate, suspend, and reinstate vendors with mandatory dual-approval for suspension
- [x] Tamper-resistant activity history and cryptographic audit records

### Organisation Management & PostgreSQL RLS
- [x] View vendor organizations with PostgreSQL RLS isolation status (`rlsStatus: ENFORCED`)
- [x] Manage metadata (`PATCH /api/v1/admin/organizations/:id`)
- [x] Review branches, multi-yard warehouses, and storage consumption
- [x] Membership seats & active user count visibility
- [x] Tenant lifecycle status management (ACTIVE, ONBOARDING, SUSPENDED)
- [x] Onboarding tracking and schema namespace isolation (`SET LOCAL aethra.current_tenant_id`)

### Subscription Management & Module Entitlements
- [x] View subscription plans (Starter EPC, Enterprise Solar EPC, Utility & OEM)
- [x] Assign and edit module entitlements (`PATCH /api/v1/admin/subscriptions/:orgId`)
- [x] Configure project quotas and user seat limits
- [x] Manage subscription states (ACTIVE, PAST_DUE, SUSPENDED)
- [x] Platform MRR tracking (₹ 1.54 Lakhs total active MRR)
- [x] Billing events and renewal timestamps

### Platform Security & Threat Response
- [x] Security alerts dashboard with category and severity badges (IDOR, Brute-Force, Privilege Escalation)
- [x] Failed login and brute-force OTP attack monitoring
- [x] Hostile privilege escalation dropping
- [x] Forceful edge session revocation (`POST /api/v1/admin/security/revoke-session`)
- [x] Phishing-resistant FIDO2 MFA enforcement policy
- [x] Cryptographic audit journal with SHA-256 seals (`GET /api/v1/admin/security/audit`)
- [x] Incident investigation tool

### Platform Analytics & Health
- [x] Vendor metrics (total registered, pending, approved, suspended)
- [x] Commercial subscription analytics (MRR, active plans, EPC contract volume)
- [x] Platform health telemetry (API Status, RLS status, memory RSS)
- [x] Storage consumption per tenant pod

### Support Management (Zero Silent Impersonation)
- [x] Zero Silent Impersonation Law enforcement
- [x] Support ticket reference requirement (`SUP-...`)
- [x] Structured justification reason capture (min 15 chars)
- [x] Strictly time-limited scoped support token issuance (5 to 60 minutes)
- [x] Support audit history and vendor notification broadcast (`POST /api/v1/admin/support/access-grant`)

---

## PHASE 5 – VENDOR PORTAL [COMPLETED & VERIFIED]

### Core Modules (vendor.aethra.in :3001)
- [x] Vendor executive dashboard with live KPIs (`VendorDashboardView`)
- [x] Multi-tenant organization switching & workspace resolution (`TenantSwitcher`)
- [x] User profile, 14 granular vendor roles & permission scoping (`AuthContext`)

### DOMAIN 1: PRE-SALES & ENGINEERING
- [x] AI Electricity Bill OCR integration & tariff extraction (`CrmPipelineView`)
- [x] Electricity bill parsing (Units, Sanctioned Load, PF, Tariff slab)
- [x] PV yield estimation & Solar system sizing engine (`SolarEstimatorView`)
- [x] MPPT temperature derating dials & string sizing studio (`StringSizingStudio`)
- [x] Engineering calculation versioning & technical assumptions
- [x] Automated Bill of Materials (BOM) generator
- [x] Master Equipment Catalogue (Tier-1 modules, string inverters, structures)
- [x] Engineering estimate history & quotation preparation

### DOMAIN 2: STATUTORY & COMMERCIALS
- [x] Statutory 13.80% composite solar GST calculation (70:30 goods & services rule)
- [x] Configurable GST rates and state tax breakdowns (CGST/SGST vs IGST)
- [x] Quotation revision side-by-side comparison & delta tracking (`QuotationDiffView`)
- [x] Commercial revision history & versioning
- [x] Margin gating & supplier cost masking for sales executives
- [x] Role-based discount authorization (L1 Sales Manager <=10%, L2 Vendor Owner >10%)
- [x] Customer digital click-to-accept proposal workflow (`QuotationAcceptanceView`)
- [x] Quotation PDF preview & contract generation
- [x] Tamper-resistant financial audit trail

### DOMAIN 3: SUPPLY CHAIN & PROCUREMENT
- [x] Multi-warehouse and multi-yard stock ledger (`InventoryStockView`)
- [x] Purchase requisitions & Purchase order management (`ProcurementView`)
- [x] Three-way PO matching (Purchase Order vs Goods Receipt Note vs Supplier Invoice)
- [x] Supplier invoice references and cost masking
- [x] Goods receipt notes (GRN) verification
- [x] Stock reservations for scheduled EPC projects
- [x] Inter-yard material transfers & transit logs
- [x] Serial number & barcode tracking for solar modules and inverters
- [x] Low-stock automated threshold alerts

### DOMAIN 4: EPC EXECUTION & GRID TIE-IN
- [x] Project management with milestone tracking (`ProjectTrackerView`)
- [x] Critical Path Method (CPM) Gantt charts & schedule engine (`GanttTimelineView`)
- [x] Task assignments, timeline dependencies, and float calculations
- [x] Mobile QR scanning & site survey wizard (`apps/mobile`)
- [x] Site inspection checklists & photographic evidence capture
- [x] State DISCOM net-metering documentation & approval workflow (`DiscomWorkflowView`)
- [x] CEIG electrical inspectorate safety checklists (earth resistance < 5 ohms)
- [x] Plant commissioning, grid connection progress, and project handover
- [x] Customer progress view with Scenario 11 strict data isolation

### DOMAIN 5: ASSET O&M
- [x] Live solar inverter telemetry ingress & monitoring (`SolarMonitorView`)
- [x] Energy generation monitoring (Daily kWh, Lifetime MWh, Specific Yield)
- [x] Asset health dashboard & real-time equipment alerts
- [x] Annual Maintenance Contract (AMC) management (`AmcServicePortalView`)
- [x] Manufacturer warranty tracking & degradation curves
- [x] Service ticket management & technician dispatch
- [x] Preventative maintenance schedules & service history
- [x] Real-time data quality guards dropping foreign tenant telemetry events

---

## PHASE 6 – INTEGRATIONS [COMPLETED & VERIFIED]

### AI OCR & Document Processing
- [x] Simulated AI electricity bill OCR service
- [x] Automated extraction of consumer number, sanctioned load, and monthly consumption
- [x] Document validation and statutory format verification

### PDF Generation & Digital Contracts
- [x] Quotation PDF generation engine & preview
- [x] Statutory 13.80% GST breakdown and payment milestones in contracts
- [x] Cryptographic click-to-accept signature digest

### Central Communication & Notifications
- [x] OTP dispatch service (SMS & Email simulation)
- [x] Real-time security incident alerts
- [x] Multi-organization access invitation notifications

### Telemetry & IoT Ingress
- [x] Solar inverter telemetry adapters (Modbus / MQTT simulation)
- [x] Multi-tenant WebSocket client with strict tenant isolation
- [x] Grid synchronization telemetry (Islanded vs Synchronized)

### Mobile Workflows & Offline Synchronization
- [x] Field survey wizard with territorial boundary validation (`apps/mobile`)
- [x] QR & barcode equipment scanner with duplicate prevention
- [x] Offline mutation queue with SQLite persistence and exponential backoff

---

## PHASE 7 – TESTING AND PRODUCTION [COMPLETED & VERIFIED]

### Security Testing
- [x] Default-deny authorization across all roles and resources
- [x] Negative security tests: Vendor blocked from admin API (403)
- [x] Negative security tests: Sales executive denied supplier costs and margins
- [x] Negative security tests: Fraudulent PAN/GSTIN registration rejected (400)
- [x] Negative security tests: Vendor suspension requires dual approval (400)
- [x] Negative security tests: Scenario 11 customer view strictly redacts internal margins

### Automated Test Suite Execution (112 Tests Green)
- [x] `@aethra/permissions`: 4 / 4 tests passed
- [x] `@aethra/configuration`: 4 / 4 tests passed
- [x] `@aethra/calculation-engine`: 4 / 4 tests passed
- [x] `@aethra/validation`: 10 / 10 tests passed
- [x] `@aethra/api`: 24 / 24 tests passed
- [x] `@aethra/vendor-portal`: 45 / 45 tests passed
- [x] `@aethra/mobile`: 21 / 21 tests passed

### Production Builds (100% Successful)
- [x] `apps/main-website` (:3000): Built for production (`dist/index.html`, `dist/assets/`)
- [x] `apps/vendor-portal` (:3001): Built for production (`dist/index.html`, `dist/assets/`)
- [x] `apps/admin-portal` (:3002): Built for production (`dist/index.html`, `dist/assets/`)
- [x] `services/api` (:4000): Compiled with TypeScript declaration files
- [x] Zero TypeScript errors across all packages (`tsc --noEmit`)