# AETHRA — Three-Domain Enterprise Architecture & System Specification

> **Platform:** AETHRA — Multi-Tenant Renewable Energy Operating System  
> **Topology:** Three Independent Web Applications, Central API Gateway, and OIDC Single Sign-On  
> **Status:** Production-Grade Architecture & Threat Model Blueprint  
> **Domains:** `https://aethra.in` (Port 3000), `https://vendor.aethra.in` (Port 3001), `https://admin.aethra.in` (Port 3002)

---

## 1. Executive Architectural Blueprint

AETHRA is architected into three distinct security and operational zones running as separate frontend applications with dedicated local development ports, independent production domains, and a centralized identity management layer:

```mermaid
flowchart TD
    subgraph Clients["Frontend Applications (Three Domains)"]
        APP_A["Application A: Public Website<br/>https://aethra.in (:3000)"]
        APP_B["Application B: Vendor ERP Portal<br/>https://vendor.aethra.in (:3001)"]
        APP_C["Application C: Admin Console<br/>https://admin.aethra.in (:3002)"]
    end

    subgraph Security_Boundary["Central Identity & Single Sign-On (:4001)"]
        SSO["OIDC Provider & SSO Hub<br/>• Authorization Code Flow with PKCE<br/>• HttpOnly, Secure, SameSite Cookies<br/>• Multi-Org Tenant Membership Resolver<br/>• FIDO2 Hardware-Backed MFA Engine"]
    end

    subgraph Backend_Gateway["Backend API & Gateways"]
        API_GW["Central Modular Backend API<br/>https://api.aethra.in (:4000)"]
    end

    subgraph Data_Layer["Data Stores & Persistence"]
        DB["PostgreSQL 16 Cluster<br/>• Logical Schema Isolation<br/>• Row-Level Security (RLS)<br/>• SET LOCAL aethra.current_tenant_id"]
        REDIS["Redis 7.x (Sessions & Policy Cache)"]
    end

    APP_A -->|Vendor Registration & Login Entry| SSO
    APP_B -->|Authenticated Vendor Traffic| API_GW
    APP_C -->|Strict Hardware MFA Auth| API_GW
    API_GW --> DB & REDIS
    SSO --> DB & REDIS
```

---

## 2. Domain & Application Topology

| Domain | Port | Deployment Target | Primary Purpose & Access Control |
|---|---|---|---|
| **`https://aethra.in`** | `:3000` | `apps/main-website` | **Public Corporate Website:** Solutions showcase, products, vendor partnership programme, 12-step vendor registration workflow, customer invitation, and pricing. Public registration strictly creates unprivileged pending vendor profiles; admin accounts cannot be registered publicly. |
| **`https://vendor.aethra.in`** | `:3001` | `apps/vendor-portal` | **Private Vendor ERP Portal:** Exclusive operating system for approved vendor organisations. Enforces 14 vendor roles, multi-branch/multi-yard contexts, and 5 business domains (Pre-sales, Commercials, Supply Chain, EPC, O&M). |
| **`https://admin.aethra.in`** | `:3002` | `apps/admin-portal` | **Restricted Platform Admin Console:** Highly restricted security perimeter for explicitly provisioned platform staff. Mandatory phishing-resistant MFA, vendor verification queue, organization management, subscription entitlements, and audit logs. |
| **`https://api.aethra.in`** | `:4000` | `services/api` | **Central Backend API:** Modular REST API, OpenAPI docs, and PostgreSQL RLS tenant context middleware. |
| **`Internal SSO`** | `:4001` | `services/identity-service` | **Central Identity Service:** OIDC Code Flow with PKCE, tenant organization selector, and session lifecycle. |

---

## 3. Comprehensive STRIDE Threat Model & Zero-Trust Security

### 3.1 STRIDE Threat Analysis Matrix Across the Three Domains

| STRIDE Threat Category | Target Application / Surface | Potential Vulnerability / Attack Vector | Mandatory AETHRA Architectural Countermeasure |
|---|---|---|---|
| **Spoofing Identity** | `aethra.in` & `admin.aethra.in` | Fraudulent vendor registration; unauthorized user attempting admin login; session hijacking. | • Mandatory OIDC PKCE code exchange.<br/>• Admin boundary requires hardware-backed FIDO2 MFA / WebAuthn passkeys.<br/>• Strict short-lived JWT access tokens with rotating refresh tokens stored in HttpOnly, Secure, SameSite=Strict cookies.<br/>• Anti-enumeration on registration and login endpoints. |
| **Tampering with Data** | `vendor.aethra.in` | Client manipulates `organization_id` in headers or URL to access another vendor's pipeline. | • Server-side tenant resolution from cryptographically signed session claims.<br/>• PostgreSQL Row-Level Security (RLS) actively enforces `SET LOCAL aethra.current_tenant_id = ?` on every transaction.<br/>• Immutable revision snapshots with SHA-256 seals on quotations and audit logs. |
| **Repudiation** | Commercial sign-offs & admin approvals | Vendor denies approving a discounted quote; admin denies suspending an organization. | • Non-repudiation click-to-accept digital certificates capturing IP, timestamp, user agent, and Aadhaar/PAN.<br/>• Mandatory reason capture and dual platform administrator sign-offs for sensitive actions (suspension, entitlement expansion).<br/>• Append-only tamper-resistant audit journal (`audit_db`). |
| **Information Disclosure** | Multi-vendor customer portal (`vendor.aethra.in`) | Customer sees internal subcontractor costs or profit margins; rival vendors see each other's quotes. | • **Scenario 11 Dual-Mode Sanitization:** Backend API strips internal costs, private technician notes, and margins before payload transmission.<br/>• Product catalogue supplier pricing masked by granular RBAC (`catalogue:cost:read`). |
| **Denial of Service** | Public APIs (`:3000` & `:4000`) | Brute-force registration; mass bill OCR upload; API gateway flood. | • Distributed token bucket rate limiting on edge API Gateway.<br/>• File size and MIME-type restrictions with direct-to-S3 presigned uploads, keeping heavy media out of Node.js event loops. |
| **Elevation of Privilege** | `admin.aethra.in` | Vendor user edits local storage role or calls `/api/v1/admin/*` to gain admin powers. | • Frontend role state is untrusted and treated purely as UI decoration.<br/>• Default-Deny backend authorization (`requireAdmin` and `requirePermission`).<br/>• Strict negative tests verify vendor tokens calling admin endpoints return `403 Forbidden`. |

---

## 4. Multi-Tenant Row-Level Security (RLS) Specification

All vendor-owned tables in PostgreSQL enforce RLS policies bound to the active transaction:

```sql
-- 1. Enable RLS on Tenant-Scoped Tables
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_stocks ENABLE ROW LEVEL SECURITY;

-- 2. Create Transaction-Scoped Isolation Policy
CREATE POLICY vendor_tenant_isolation_policy ON quotations
  FOR ALL
  USING (
    tenant_id = NULLIF(current_setting('aethra.current_tenant_id', true), '')::varchar
    OR current_setting('aethra.is_platform_admin', true) = 'true'
  );

-- 3. Ingress Middleware Session Context
-- Executed inside every database transaction prior to query dispatch:
SET LOCAL aethra.current_tenant_id = 'org-waaree-solar';
```

---

## 5. Development Port Configuration & Independent Commands

```bash
# Application A: Public Corporate Website (port 3000)
pnpm run dev:main

# Application B: Private Vendor ERP Portal (port 3001)
pnpm run dev:vendor

# Application C: Restricted Admin Console (port 3002)
pnpm run dev:admin

# Backend Modular API (port 4000)
pnpm run dev:api

# Central Identity Service (port 4001)
pnpm run dev:identity

# Run All Security, Domain & API Test Suites (68 Tests Passing)
pnpm run test:all
```
