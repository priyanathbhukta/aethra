# AETHRA — Enterprise Renewable Energy Operating System
## Platform Architecture, Domain Capabilities, Component Topology & Interaction Specification

> **Classification:** Enterprise Architectural Blueprint & Operating Specification  
> **Document Reference:** `AETHRA-ENTERPRISE-PLATFORM-SPECIFICATION.md`  
> **Target Audience:** Principal Architects, Engineering Leadership, Product Designers, Enterprise EPC Partners  
> **Applicable Stack:** Next.js 14+ / React 19 (`apps/web`), React Native (`apps/mobile`), Node.js 20+ LTS, NestJS 10.x, PostgreSQL 16 (RLS), Apache Kafka / Redpanda, Redis 7.x, Web BFF (`:8001`), Mobile BFF (`:8002`)

---

## Executive Summary: The AETHRA Manifesto

**AETHRA** is not a generic SaaS dashboard, a startup landing page, or an off-the-shelf CRM clone. It is a **production-grade, multi-tenant renewable energy operating system and Enterprise Resource Planning (ERP) platform** engineered from first principles for the renewable energy ecosystem—specifically tailored for India and emerging global clean-energy markets.

The renewable energy sector—spanning residential rooftop solar, Commercial & Industrial (C&I) solar, utility-scale ground-mounted solar farms, Battery Energy Storage Systems (BESS), and Electric Vehicle (EV) charging microgrids—faces systemic operational friction:
1. **Fragmented Workflows:** Disconnected spreadsheets for lead management, external CAD tools for panel sizing, ad-hoc WhatsApp communication for site surveys, and siloed accounting software.
2. **Statutory & Tax Complexity:** Intricate Indian composite tax structures (such as the statutory **13.80% blended GST** on solar turnkey EPC: $70\%$ equipment at $12\%$ GST plus $30\%$ services at $18\%$ GST).
3. **Multi-State Regulatory Hurdles:** Bureaucratic Net-Metering stage-gates across divergent state Distribution Companies (DISCOMs like BESCOM in Karnataka, MSEDCL in Maharashtra, TSSPDCL in Telangana, TANGEDCO in Tamil Nadu) and Chief Electrical Inspector to Government (CEIG) electrical safety mandates.
4. **Hostile Multi-Tenant Trust Dynamics:** Competing Solar EPC contractors and vendors share customer touchpoints, requiring absolute data isolation where internal procurement costs, subcontractor payouts, and gross margins must never leak to customers or rival vendors.

AETHRA solves these challenges through a **mission-critical B2B2C architecture**: an industrial-strength foundation combining the ergonomics and velocity of **Linear**, the transactional transparency of **Stripe Dashboard**, the enterprise governance of **Atlassian Admin**, and the real-time operational telemetry of **Grafana Enterprise**.

---

## 1. What is AETHRA?

### 1.1 Definition & Identity
AETHRA is a **unified enterprise cloud operating system** that manages the entire lifecycle of renewable energy assets:
$$\text{Lead Capture} \longrightarrow \text{Solar Engineering} \longrightarrow \text{Statutory Quotation} \longrightarrow \text{Procurement} \longrightarrow \text{EPC Construction} \longrightarrow \text{DISCOM Grid Interconnect} \longrightarrow \text{Handover} \longrightarrow \text{Asset O\&M}$$

It serves two interconnected groups:
1. **The B2B Ecosystem (Energy Providers & Executors):** Solar EPC contractors, renewable developers, component distributors, project managers, design engineers, field technicians, and compliance officers.
2. **The B2C / B2B End-Users (Asset Owners & Off-takers):** Residential homeowners, housing societies (RWAs), industrial plant owners, and commercial facility managers.

### 1.2 Strict Brand & Design Language
AETHRA enforces an uncompromising enterprise design standard—the **Enterprise Liquid Glass System**:
- **Official Brand Palette:**
  - **AETHRA Green (`#00C987`):** Primary brand accent, verified status, active energy generation.
  - **Deep Forest (`#063B2E`):** Core enterprise background, high-contrast navigation, authoritative chrome.
  - **Emerald (`#008B62`):** Secondary brand indicator, approved stage gates, positive yield.
  - **Mint (`#C8F7E7`):** Translucent glass highlight, badge backgrounds, float slack buffers.
  - **Ink (`#14251F`):** Primary text and data display, uncompromising legibility.
  - **Slate (`#53635D`):** Secondary metadata, electrical standards reference, axis ticks.
  - **Pale Neutral (`#F4F8F6`):** Viewport canvas, card backgrounds, non-distracting work surfaces.
  - **Pure White (`#FFFFFF`):** High-density data tables, modal dialogs, crisp contrast cards.
- **Typography:** Strictly **Inter** across all viewports.
- **Iconography:** Engineered technical vector SVGs; **strictly zero emojis**.
- **Radii:** Rectangular enterprise radii (`2px`, `4px`, `6px`, `8px`, `12px`); strictly **zero rounded-full pill buttons**.
- **Data Integrity:** **100% solid readable data tables**—glassmorphism and blur effects are forbidden on data grids.

---

## 2. What Does AETHRA Do?

AETHRA automates and secures the five core operational pillars of clean energy delivery:

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   AETHRA OPERATIONAL PILLARS                                  │
├───────────────────┬───────────────────┬───────────────────┬───────────────────┬───────────────┤
│ 1. Pre-Sales &    │ 2. Statutory      │ 3. Supply Chain & │ 4. Grid           │ 5. Asset      │
│ Engineering       │ Commercials       │ EPC Execution     │ Interconnect      │ Operations    │
├───────────────────┼───────────────────┼───────────────────┼───────────────────┼───────────────┤
│ • AI Bill OCR     │ • 13.80% Comp GST │ • Inventory Stock │ • Multi-State     │ • Inverter    │
│ • Sizing Engine   │ • Revision Diff   │ • 3-Way PO Match  │   DISCOM Portals  │   Telemetry   │
│ • MPPT Voltage    │ • Margin Gating   │ • CPM Gantt Chart │ • CEIG Safety     │ • BESS State  │
│   Window Dial     │ • Click-to-Accept │ • Mobile Scanner  │ • Bi-directional  │ • AMC SLA     │
│ • Single Line     │ • Frozen Ledger   │ • QR Verification │   Net Metering    │   Service     │
│   Diagram (SLD)   │   Snapshots       │ • Critical Path   │ • PPA Signing     │ • Fault Trips │
└───────────────────┴───────────────────┴───────────────────┴───────────────────┴───────────────┘
```

### 2.1 Pre-Sales & Solar Engineering Studio
- **AI Electricity Bill Scanner:** Extracts sanctioned load (kW), tariff category (LT-2, HT-1), monthly kWh consumption patterns, and DISCOM consumer account identifiers from scanned PDFs or photos.
- **Photovoltaic Yield & ROI Simulation:** Computes optimal rooftop capacity, annual generation yield ($\approx 1,450\text{ kWh/kWp}$ in peninsular India), lifetime financial savings, and payback period (typically $3.2$ to $4.5$ years).
- **Inverter MPPT Matching & String Sizing:** Physics engine derates panel specifications across Indian climatic bounds ($-5^\circ\text{C}$ winter dawn to $+55^\circ\text{C}$ summer cell temperature), matching open-circuit voltage ($V_{oc,\text{cold}}$) and maximum power voltage ($V_{mp,\text{hot}}$) to the inverter's MPPT window, preventing equipment burnout.
- **Automated Bill of Materials (BOM):** Dynamically computes required module counts, string combinations, DC/AC cables, mounting structures, and distribution boxes.

### 2.2 Statutory Commercial Proposals & Governance
- **Indian Composite Solar GST Formulation:** Enforces statutory blending:
  $$\text{Total GST} = (\text{Base} \times 0.70 \times 0.12) + (\text{Base} \times 0.30 \times 0.18) = \text{Base} \times 0.1380\quad (13.80\%)$$
- **Quotation Revision Diff Engine:** Git-like side-by-side comparison between proposal revisions. Detects added, removed, or modified hardware line items, rate deltas, and tax variances.
- **Tiered Commercial Discount Authority Matrix:**
  - $\text{Discount} \le 5.0\%$: Authorized by Sales Representative (`SELF_AUTHORIZED`).
  - $5.0\% < \text{Discount} \le 10.0\%$: Requires Branch Manager Sign-off (`BRANCH_MANAGER_REQUIRED`).
  - $\text{Discount} > 10.0\%$ or $\text{Gross Margin} < 18.0\%$: Mandatory Vendor Owner Sign-off (`VENDOR_OWNER_REQUIRED`).
- **Digital Click-to-Accept Portal:** Generates legally binding, tamper-evident customer sign-off certificates with client IP, timestamp, user agent, and Aadhaar/PAN verification.

### 2.3 Supply Chain & EPC Construction Tracking
- **Multi-Warehouse Stock Ledger:** Append-only inventory tracking module serials, reserving hardware allocations upon quotation acceptance to prevent double-booking.
- **3-Way Match Procurement Audit:** Reconciles Purchase Orders (PO), Goods Receipt Notes (GRN), and Supplier Invoices prior to payment clearance.
- **Critical Path Method (CPM) Construction Gantt:** Computes early start ($ES$), early finish ($EF$), late start ($LS$), late finish ($LF$), total float ($TF$), and free float ($FF$), visually identifying critical tasks with zero float tolerance.
- **Mobile Hardware Barcode / QR Scanner:** Field technicians scan module barcodes and inverter MAC addresses on site, cross-checking against the warehouse dispatch manifest to eliminate counterfeit or swapped equipment.

### 2.4 Statutory Grid Interconnect & CEIG Compliance
- **Multi-State DISCOM Portal Integrations:** Tracks stage-gates across Karnataka (BESCOM), Maharashtra (MSEDCL), Telangana (TSSPDCL), and Tamil Nadu (TANGEDCO).
- **Chief Electrical Inspector to Government (CEIG) Safety Verification:**
  - Combined Earth Pit Resistance verification ($< 5.0\,\Omega$).
  - Lightning Arrestor (LA) down-conductor continuity.
  - Anti-islanding trip cutoff testing ($< 2.0\text{ seconds}$).
  - Four-pole lockable manual external AC isolator.
  - Bilingual danger notice plates.

### 2.5 Asset Operations, Telemetry & Multi-Vendor Governance
- **Real-Time Telemetry & BESS Ingestion:** Streams solar inverter power (kW), daily energy yield (kWh), grid status, and battery state-of-charge (SoC).
- **AMC Service Desk:** Manages Annual Maintenance Contracts, preventative maintenance schedules, and inverter fault ticket dispatches.
- **Scenario 11 Strict Data Isolation:** Automatically sanitizes customer-facing views, stripping subcontractor purchase costs, internal gross margins, and staff notes.
- **DPDP Act Customer Consent Hub:** Allows customers to grant and instantly revoke operational access to multiple vendors without exposing private historical records.

---

## 3. How Does AETHRA Do It? (Architectural Principles)

AETHRA's architectural foundation prioritizes structural integrity over visual embellishment:

$$\mathbf{Security} > \mathbf{Compliance} > \mathbf{Auditability} > \mathbf{Usability} > \mathbf{Visual\ Design}$$

```mermaid
flowchart TD
    subgraph CoreLaws["Core Architectural Laws"]
        L1["Law 1: Hostile Environment UI<br/>Never trust client state, storage, or headers"]
        L2["Law 2: Database-Per-Service<br/>19 isolated PostgreSQL schemas with RLS"]
        L3["Law 3: Two-Tier Ingress<br/>Web BFF :8001 & Mobile BFF :8002 only"]
        L4["Law 4: Event-Driven Sagas<br/>Transactional Outbox & Deduplicating Inbox"]
        L5["Law 5: Scenario 11 Isolation<br/>Dual-mode customer sanitization"]
    end
```

### 3.1 Hostile Environment & Simultaneous 4-Layer Route Guards
Every protected view evaluates four layers simultaneously before mounting:
1. **Route Guard:** Verifies valid session tokens and cryptographic signatures.
2. **Tenant Guard:** Compares active URL and session claims against organizational tenancy; detects cross-tenant tampering.
3. **Granular RBAC / ABAC Guard:** Verifies fine-grained permissions (e.g. `engineering:sizing:simulate`, `quotation:write`, `procurement:read`).
4. **Backend Gateway Verification:** Pings Web BFF (`:8001`) with distributed correlation IDs to confirm server-side validity.

### 3.2 Two-Tier Ingress (Zero Direct Microservice Coupling)
Frontend applications never connect directly to domain microservices or databases. All requests flow exclusively through specialized Backend-for-Frontend (BFF) gateways:
- **Web BFF (`http://localhost:8001`):** Aggregates high-density desktop views, manages Server-Sent Events (SSE), and handles bulk operational tables.
- **Mobile BFF (`http://localhost:8002`):** Optimized for low-bandwidth cellular environments, handles batch offline sync mutations and camera image streaming.

### 3.3 Database-Per-Service & PostgreSQL Row-Level Security (RLS)
The platform divides persistence across 19 dedicated logical databases. Services never perform cross-database queries or foreign keys. Every query enforces tenant context via transaction-scoped session variables:
```sql
SET LOCAL aethra.current_tenant_id = 'org-tata-solar';
-- PostgreSQL RLS policy automatically filters:
-- WHERE tenant_id = current_setting('aethra.current_tenant_id')
```

### 3.4 Decoupled Event-Driven Sagas (Apache Kafka)
Business transactions spanning multiple microservices (e.g., Quotation Acceptance $\to$ Stock Reservation $\to$ Project Creation) execute via **Choreographed & Orchestrated Sagas** using Kafka event topics:
- **Transactional Outbox Pattern:** State mutations and outgoing domain events are written to the local database in a single atomic ACID transaction.
- **Deduplicating Inbox Pattern:** Consumers log incoming message IDs in an idempotent inbox table, guaranteeing exact-once processing semantics even during network retries.

---

## 4. Components Serving Businesses and Customers

The platform consists of 20 integrated components split between B2B commercial operators and B2C/C&I asset owners:

```mermaid
graph TB
    subgraph Clients["AETHRA Client Interfaces"]
        WEB["Desktop Web ERP Portal<br/>(apps/web :3000)"]
        MOB["Field Mobility App<br/>(apps/mobile Expo)"]
    end

    subgraph Ingress["Tier 0: Two-Tier Gateway Ingress"]
        WBFF["Web BFF Gateway<br/>(:8001)"]
        MBFF["Mobile BFF Gateway<br/>(:8002)"]
    end

    subgraph B2B_Components["B2B Enterprise Modules (EPC & Vendors)"]
        C1["1. Executive Overview"]
        C2["2. CRM & Bill Scanner"]
        C3["3. Solar Sizing Engine"]
        C4["4. Inverter MPPT Studio"]
        C5["5. Equipment Catalogue"]
        C6["6. Quotation Studio & Diff"]
        C7["7. Construction Gantt"]
        C8["8. DISCOM & CEIG Workflow"]
        C9["9. Inventory & Multi-Yard"]
        C10["10. Procurement 3-Way Match"]
        C11["11. AMC Service Desk"]
        C12["12. Org Quotas & Billing"]
        C13["13. Audit Journal"]
        C14["14. Command Palette (Cmd+K)"]
        C15["15. Field Mobility Suite"]
    end

    subgraph Customer_Components["Customer-Facing Modules (Asset Owners)"]
        C16["16. Proposal Acceptance Portal"]
        C17["17. Customer Milestone Viewer"]
        C18["18. DPDP Consent Hub"]
        C19["19. Telemetry & BESS Monitor"]
        C20["20. On-Glass Sign-Off Pad"]
    end

    WEB --> WBFF
    MOB --> MBFF
    WBFF --> B2B_Components & Customer_Components
    MBFF --> B2B_Components & Customer_Components
```

### 4.1 B2B Enterprise Components (For EPCs, Vendors & Staff)

| Component Name | File / Location | Primary Functional Responsibility |
|---|---|---|
| **1. Executive Overview** | `VendorDashboardView.tsx` | High-level commercial KPIs: MTD Revenue (INR), active EPC projects, pipeline conversion rates, and urgent SLA tickets. |
| **2. CRM & Bill Scanner** | `CrmPipelineView.tsx` | Lead management pipeline with OCR modal parsing consumer number, monthly kWh, and sanctioned load. |
| **3. Solar Sizing Engine** | `SolarEstimatorView.tsx` | Rooftop solar yield, payback simulation, and sanctioned load feasibility gating. |
| **4. Inverter MPPT Studio** | `StringSizingStudio.tsx` | Climatic voltage window dial ($-5^\circ\text{C}$ to $55^\circ\text{C}$), series module limits, DC/AC overloading ratio, and vector Single-Line Diagram. |
| **5. Equipment Catalogue** | `CatalogueView.tsx` | Master catalogue of Tier-1 modules, inverters, and BOS hardware with role-based supplier cost masking. |
| **6. Quotation Studio & Diff** | `QuotationStudioView.tsx`<br/>`QuotationDiffView.tsx` | 13.80% composite GST calculations, frozen revision snapshots, side-by-side Git-like diffs, and tiered discount approval gates. |
| **7. Construction Gantt** | `GanttTimelineView.tsx` | Pure vector SVG Critical Path Method (CPM) timeline with forward/backward pass, dependency Béziers, and float slack buffers. |
| **8. DISCOM & CEIG Workflow** | `DiscomWorkflowView.tsx` | Multi-state statutory net-metering tracker (BESCOM, MSEDCL, TSSPDCL, TANGEDCO) and CEIG electrical safety checklist. |
| **9. Inventory & Multi-Yard** | `InventoryStockView.tsx` | Multi-warehouse stock balances, serial number allocations, and EPC project reservations. |
| **10. Procurement 3-Way Match** | `ProcurementView.tsx` | Purchase Order (PO) creation, Goods Receipt Notes (GRN), invoice matching, and automated debit note generation. |
| **11. AMC Service Desk** | `AmcServicePortalView.tsx` | Preventative and corrective maintenance desk, inverter fault alarms, and field technician dispatch. |
| **12. Org Quotas & Billing** | `OrganizationBillingView.tsx` | Tenant subscription plans, S3 document storage quotas, user licenses, and tax invoices. |
| **13. Audit Journal** | `AuditJournalView.tsx` | Append-only immutable security ledger with SHA-256 tamper seals and distributed correlation tracking. |
| **14. Command Palette (`Cmd+K`)**| `CommandPalette.tsx` | Sub-50ms keyboard-driven search and operational jump engine across all views, tools, and statutory checklists. |
| **15. Field Mobility Suite** | `sqliteSyncManager.ts`<br/>`EquipmentScanner.ts` | Offline SQLite sync queue with exponential backoff and on-site hardware barcode/QR verification. |

### 4.2 Customer-Facing Components (For Residential & Commercial Asset Owners)

| Component Name | File / Location | Primary Functional Responsibility |
|---|---|---|
| **16. Proposal Acceptance Portal** | `QuotationAcceptanceView.tsx` | Clean, transparent proposal portal with payment milestones and digital click-to-accept legal signing. |
| **17. Customer Milestone Viewer** | `ProjectTrackerView.tsx` | Customer-safe EPC tracking view with internal costs, margins, and private technician notes stripped (Scenario 11). |
| **18. DPDP Consent Hub** | `ConsentHubView.tsx` | Indian Digital Personal Data Protection (DPDP) Act consent manager allowing instant access grants and revocations. |
| **19. Telemetry & BESS Monitor**| `SolarMonitorView.tsx` | Real-time generation dial (kW), daily solar energy yield (kWh), carbon offset metrics, and BESS battery status. |
| **20. On-Glass Sign-Off Pad** | `CustomerSignoffModal.ts` | Mobile vector signature pad analyzing stroke geometry to reject accidental taps and generate tamper-evident SHA-256 sign-off certificates. |

---

## 5. How Components Interact with Each Other

### 5.1 The Two-Tier Ingress Pipeline
The interaction between the user interface and the underlying microservice ecosystem strictly follows the two-tier ingress architecture:

```mermaid
sequenceDiagram
    autonumber
    participant UI as Desktop Web / Mobile UI
    participant BFF as Web BFF (:8001) / Mobile BFF (:8002)
    participant GW as API Gateway (:8000)
    participant SEC as Access Control & Identity
    participant SVC as Domain Microservice
    participant DB as PostgreSQL 16 (RLS)

    UI->>BFF: HTTPS Request + JWT Token + x-tenant-id
    Note over BFF: Enforces Route & Tenant Guard
    BFF->>GW: Forward verified request with internal M2M credentials
    GW->>SEC: Validate RBAC/ABAC claims
    SEC-->>GW: Claims verified (e.g. quotation:write)
    GW->>SVC: Dispatch to Bounded Context Service
    SVC->>DB: SET LOCAL aethra.current_tenant_id = 'org-tata'
    SVC->>DB: Execute query with RLS enforcement
    DB-->>SVC: Tenant-isolated dataset
    SVC-->>GW: Domain response
    GW-->>BFF: Unified JSON response
    BFF-->>UI: Sanitized response (Customer-Safe if required)
```

### 5.2 Key Cross-Component Lifecycle Workflows

#### Workflow 1: Pre-Sales to Proposal Issuance
```
[CRM Pipeline View] ──(Prefill Load & Tariff)──> [Solar Sizing Engine]
                                                        │
                                          (Optimal kWp & Yield)
                                                        ▼
[Quotation Studio v2] <──(Module Specs & MPPT)── [Inverter MPPT Studio]
        │
   (Compute 13.80% GST & Milestones)
        ▼
[Quotation Diff Engine] ──(Discount > 10%?)──> [Vendor Owner Sign-Off Gate]
        │
  (Issued Proposal)
        ▼
[Customer Proposal Portal]
```
1. **Lead Qualification:** The sales rep inputs or scans an electricity bill in the **CRM & Bill Scanner**.
2. **Yield Simulation:** Consumption metrics prefill the **Solar Sizing Engine**, which computes recommended capacity ($9.9\text{ kWp}$) and payback period.
3. **Electrical Verification:** The engineer opens the **Inverter MPPT Studio**, verifying that 18 Waaree 550W modules on a Solis 10kW inverter stay within safe voltage limits ($V_{oc,\text{cold}} = 732\text{V} < 1000\text{V}$).
4. **Commercial Pricing:** The **Quotation Studio** generates line items with statutory composite 13.80% GST and 3-stage milestone payments ($20\% - 60\% - 20\%$).
5. **Governance Gating:** If a discount exceeds $10\%$, the **Quotation Diff Engine** flags the proposal and requires the Vendor Owner's digital authorization before issuing.

---

#### Workflow 2: Quotation Acceptance to EPC Project Execution Saga
When a customer accepts a proposal, AETHRA triggers an asynchronous distributed saga orchestrated via Apache Kafka:

```mermaid
sequenceDiagram
    autonumber
    participant Cust as Customer Portal
    participant QService as Quotation Service
    participant Kafka as Apache Kafka (Topics)
    participant PService as Project Management
    participant InvService as Inventory Service
    participant EngService as Engineering Service
    participant NotifService as Notification Service

    Cust->>QService: POST /quotations/{id}/accept (Digital Signature)
    QService->>QService: Lock quote revision & write outbox event
    QService-->>Kafka: quotation.quote.accepted.v1

    Kafka->>PService: Consume event
    PService->>PService: Create EPC Project record & milestone tracker
    PService-->>Kafka: project.project.created.v1

    Kafka->>InvService: Consume project.created
    InvService->>InvService: Reserve modules, inverters & BOS from Warehouse Yard
    InvService-->>Kafka: inventory.stock.reserved.v1

    Kafka->>EngService: Consume project.created
    EngService->>EngService: Freeze engineering design version & SLD
    EngService-->>Kafka: engineering.design.approved.v1

    Kafka->>NotifService: Consume stock.reserved & project.created
    NotifService-->>Cust: WhatsApp / Email confirmation with project tracking link
```

---

#### Workflow 3: On-Site Construction & Physical Barcode Reconciliation
```
[CPM Gantt Timeline] ──(Work Order Milestone)──> [Mobile Dispatch Feed]
                                                         │
                                             (Technician on Roof)
                                                         ▼
[Warehouse Manifest] <──(Cross-check Serials)── [Mobile QR/Barcode Scanner]
                                                         │
                                               (Verified Match)
                                                         ▼
[DISCOM & CEIG Workflow] <──(Earthing & Trip)── [CEIG Safety Inspector]
        │
  (Joint Meter Testing Approval)
        ▼
[Customer Handover Pad] ──(Vector Signature)──> [Handover Completion]
```
1. **Work Order Dispatch:** The **Gantt Timeline** advances to "Module Clamping & Inverter Installation".
2. **Mobile Field Receipt:** The site technician receives the task in the **Field Mobility App**.
3. **Counterfeit Gating:** The technician scans each module barcode and inverter QR code using the **Mobile Equipment Scanner**. The app checks each serial against the warehouse dispatch manifest; unmanifested or duplicate serials are immediately rejected.
4. **CEIG Safety Inspection:** The compliance team tests earth pit resistance ($2.85\,\Omega < 5.0\,\Omega$) and records results in the **DISCOM & CEIG Clearance View**.
5. **Final Handover:** The customer inspects the plant and signs the **On-Glass Customer Signature Pad**, generating a tamper-evident SHA-256 certificate that marks the project complete.

---

#### Workflow 4: Real-Time Asset Monitoring & Scenario 11 Dual-Mode Redaction
Once energized, solar telemetry streams to the platform while strict data sanitization protects commercial privacy:

```mermaid
flowchart TD
    subgraph IoT_Ingress["Inverter IoT Cloud"]
        INV["Solis / Growatt Inverter"] -->|Telemetry Payload| WBFF["Web BFF Telemetry Stream<br/>(:8001)"]
    end

    subgraph Data_Isolation["Scenario 11 Dual-Mode Sanitization Barrier"]
        WBFF --> ROUTER{"User Role & Tenancy"}
        
        ROUTER -->|Vendor Owner / Project Mgr| INTERNAL["Internal Project View<br/>• Total Contract Value: ₹5,20,000<br/>• Subcontractor Cost: ₹3,40,000<br/>• Gross Margin: ₹1,80,000 (34.6%)<br/>• Private Notes: Crane discount applied"]
        
        ROUTER -->|Customer / Asset Owner| SANITIZER["Sanitization Engine"]
        SANITIZER -->|Strips Costs, Margins & Notes| CUSTOMER["Customer-Safe View<br/>• Contract Value: ₹5,20,000<br/>• Subcontractor Costs: [REDACTED]<br/>• Gross Margin: [REDACTED]<br/>• Private Notes: [REDACTED]<br/>• Progress: 100% Commissioned"]
    end

    subgraph UI_Display["Client Presentations"]
        INTERNAL --> V_VIEW["Vendor EPC Project Tracker"]
        CUSTOMER --> C_VIEW["Customer Milestone & Generation Portal"]
    end
```

---

## 6. Enterprise Quality Gates & Verification Standards

To guarantee mission-critical reliability, AETHRA enforces strict verification gates across all 31 monorepo packages:

1. **Accessibility (WCAG 2.1 AA):** All inputs, buttons, and tables feature high-contrast visible focus rings (`focus:ring-[#00C987]`), keyboard navigation (Arrow Up/Down, Enter, Esc), and semantic ARIA labeling.
2. **Performance Budgets:**
   - **Largest Contentful Paint (LCP):** $\le 2.2\text{ seconds}$.
   - **Interaction to Next Paint (INP):** $\le 100\text{ ms}$.
   - **Cumulative Layout Shift (CLS):** $\le 0.05$.
   - **Initial Client Bundle:** $\le 140\text{ KB}$ gzipped (current Vite build is $118.47\text{ KB}$).
3. **Automated Verification:**
   - **Web App (`apps/web`):** 10 test suites, 45 tests passing.
   - **Mobile App (`apps/mobile`):** 5 test suites, 21 tests passing.
   - **Monorepo Integration:** 56/56 Turborepo tasks passing across all 31 microservice packages.

---

## 7. Summary: The AETHRA Value Proposition

AETHRA is the operating backbone for the renewable energy revolution. By replacing fragmented consumer tools with an engineered, security-first enterprise ERP:
- **Solar EPC Companies** preserve gross margins, eliminate counterfeit components, and cut quotation turnarounds from days to seconds.
- **Service Technicians** gain offline-capable mobile workflows that eliminate paperwork and reconcile warehouse inventory in real time.
- **Customers & Asset Owners** receive transparent, customer-safe tracking, statutory net-metering visibility, and real-time generation insights without compromising vendor commercial confidentiality.
