# EPC Domain Integration Modularization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modularize the EPC domain frontend components into a dedicated directory structure and centralize all EPC-related BFF API calls into a dedicated service, establishing clean domain boundaries aligned with the modular monolith backend architecture.

**Architecture:** Extract EPC views from the monolithic `AppErpRouter` and shared views directory into a dedicated `components/epc/` domain module. Create `epcService.ts` as the single source of truth for all EPC backend interactions. Maintain existing `RouteGuard` permission checks while enforcing domain-level scopes.

**Tech Stack:** React 18, TypeScript 5.x, Vite, Tailwind CSS, existing BFF client pattern, `RouteGuard` security layer.

**Spec:** `docs/superpowers/specs/2026-11-29-epc-integration-design.md` (this plan's design basis)

---

## Global Constraints

- All API calls must route through `WebBffClient` (port 8001), no direct microservice calls.
- Preserve existing 4-layer `RouteGuard` verification on every route.
- Use `shared-types` package for all DTOs and enums (`ProjectStatus`, `ModuleCode.PROJECT`, etc.).
- Do not hardcode tax rates (13.80% GST) or engineering assumptions.
- Every critical action must be auditable via `AuditEvent` correlation IDs.
- All new components must have loading, empty, success, and error states.
- Mock data in `WebBffClient` was removed in prior fixes — all services must handle real API errors.

---

## Review Focus

| Input / Condition | Expected Behavior |
|-------------------|-------------------|
| Invalid project UUID in route param | `RouteGuard` denies access; UI shows 404 via `NotFoundView` |
| Tenant mismatch between token claim and active org | `RouteGuard` returns `TENANT_MISMATCH`; no data leaked |
| Expired subscription accessing EPC module | `RouteGuard` returns `PERMISSION_DENIED` for `project:*` scope |
| Backend BFF returns 503 during project fetch | `epcService` propagates error; UI renders `ErrorBoundary` fallback |
| User with `vendor_employee` role attempts engineering estimate | `RouteGuard` checks `engineering:sizing:simulate` permission; denies if missing |

---

### Task 1: Create EPC Domain Directory Structure

**Files:**
- Create: `apps/web/src/components/epc/index.ts`
- Create: `apps/web/src/components/epc/epc-routing.tsx`
- Create: `apps/web/src/components/epc/hooks/useProjectContext.ts`

**Interfaces:**
- Consumes: None (foundational structure)
- Produces: `EPCRoutes` component for `AppErpRouter`; `useProjectContext` hook for project-scoped data

- [ ] **Step 1: Create `components/epc/index.ts` barrel export**

```typescript
// Barrel exports for EPC domain
export * from './epc-routing';
export * from './hooks/useProjectContext';
```

- [ ] **Step 2: Create `epc-routing.tsx` with nested route structure**

```typescript
// Maps currentTab to EPC views with RouteGuard
import { EPCRoutes } from './epc-routing';
// Usage in AppErpRouter: <EPCRoutes currentTab={currentTab} onTabChange={setCurrentTab} />
```

- [ ] **Step 3: Create `useProjectContext` hook for shared project state**

```typescript
// Returns { projectId, project, isLoading, error }
// Consumes ProjectTrackerView's project selection state
```

- [ ] **Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/epc/
git commit -m "feat(epc): create domain directory structure and routing"
```

---

### Task 2: Migrate EPC Views to Domain Directory

**Files:**
- Move: `apps/web/src/components/views/ProjectTrackerView.tsx` → `apps/web/src/components/epc/views/ProjectTrackerView.tsx`
- Move: `apps/web/src/components/projects/GanttTimelineView.tsx` → `apps/web/src/components/epc/views/GanttTimelineView.tsx`
- Move: `apps/web/src/components/projects/DiscomWorkflowView.tsx` → `apps/web/src/components/epc/views/DiscomWorkflowView.tsx`
- Modify: `apps/web/src/components/epc/views/*.tsx` (update import paths)
- Create: `apps/web/src/components/epc/views/index.ts` (barrel)

**Interfaces:**
- Consumes: `useProjectContext` hook from Task 1
- Produces: Views ready for `EPCRoutes` composition

- [ ] **Step 1: Move and update `ProjectTrackerView.tsx` imports**

```typescript
// Update relative imports to point to new locations
import { useProjectContext } from '../hooks/useProjectContext';
import { epcService } from '../../services/epcService';
```

- [ ] **Step 2: Move and update `GanttTimelineView.tsx` imports**

```typescript
// Same import updates; ensure it consumes useProjectContext
```

- [ ] **Step 3: Move and update `DiscomWorkflowView.tsx` imports**

```typescript
// Same import updates
```

- [ ] **Step 4: Create barrel export `epc/views/index.ts`**

```typescript
export { ProjectTrackerView } from './ProjectTrackerView';
export { GanttTimelineView } from './GanttTimelineView';
export { DiscomWorkflowView } from './DiscomWorkflowView';
```

- [ ] **Step 5: Verify TypeScript compiles and views render**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/epc/views/ apps/web/src/components/projects/
git commit -m "feat(epc): migrate EPC views to domain directory"
```

---

### Task 3: Create EPC Service Layer (`epcService.ts`)

**Files:**
- Create: `apps/web/src/services/epcService.ts`
- Modify: `apps/web/src/services/webBffClient.ts` (remove EPC-related methods if any exist)

**Interfaces:**
- Consumes: `WebBffClient` instance, `shared-types` DTOs (`WebProjectView`, `WebProjectMilestone`, `BOMEstimate`)
- Produces: `epcService` singleton with typed methods for all EPC backend interactions

- [ ] **Step 1: Define `epcService` class with typed methods**

```typescript
// In epcService.ts
export class EpcService {
  constructor(private bff: WebBffClient) {}

  async getProjectList(): Promise<WebProjectView[]>
  async getProjectById(id: string): Promise<WebProjectView | null>
  async getProjectMilestones(projectId: string): Promise<WebProjectMilestone[]>
  async getBOMEstimate(projectId: string): Promise<BOMEstimate>
  async createProject(input: CreateProjectInput): Promise<WebProjectView>
  async updateProjectMilestone(projectId: string, milestoneId: string, input: UpdateMilestoneInput): Promise<WebProjectMilestone>
  async submitDiscomApplication(projectId: string, payload: DiscomApplicationPayload): Promise<void>
  async submitCeigApplication(projectId: string, payload: CeigApplicationPayload): Promise<void>
}
```

- [ ] **Step 2: Implement methods using `bff.fetchBff` with proper error propagation**

```typescript
// No try/catch returning mock data — let errors propagate to ErrorBoundary
async getProjectList() {
  return this.bff.fetchBff<WebProjectView[]>('/projects');
}
```

- [ ] **Step 3: Export singleton instance**

```typescript
export const epcService = new EpcService(webBffClient);
```

- [ ] **Step 4: Update `webBffClient.ts` — verify no EPC methods remain**

Ensure no duplicate EPC fetch methods exist in `WebBffClient` class.

- [ ] **Step 5: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/services/epcService.ts apps/web/src/services/webBffClient.ts
git commit -m "feat(epc): create epcService layer with typed API contracts"
```

---

### Task 4: Wire EPC Views to `epcService`

**Files:**
- Modify: `apps/web/src/components/epc/views/ProjectTrackerView.tsx`
- Modify: `apps/web/src/components/epc/views/GanttTimelineView.tsx`
- Modify: `apps/web/src/components/epc/views/DiscomWorkflowView.tsx`

**Interfaces:**
- Consumes: `epcService` from Task 3
- Produces: Views that fetch real data via domain service

- [ ] **Step 1: Update `ProjectTrackerView` to use `epcService.getProjectList()`**

Replace any direct `webBffClient` usage with `epcService`.

- [ ] **Step 2: Update `GanttTimelineView` to use `epcService.getProjectMilestones()` and `getBOMEstimate()`**

Ensure proper loading/error states.

- [ ] **Step 3: Update `DiscomWorkflowView` to use `epcService.submitDiscomApplication()` and `submitCeigApplication()`**

- [ ] **Step 4: Verify all views have loading, empty, success, error states**

Each view must render appropriate UI for each async state.

- [ ] **Step 5: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/epc/views/
git commit -m "feat(epc): wire EPC views to epcService"
```

---

### Task 5: Update `AppErpRouter` to Use `EPCRoutes`

**Files:**
- Modify: `apps/web/src/components/AppErpRouter.tsx`

**Interfaces:**
- Consumes: `EPCRoutes` from Task 1
- Produces: Simplified ERP router delegating EPC tabs to domain router

- [ ] **Step 1: Import `EPCRoutes` in `AppErpRouter`**

```typescript
import { EPCRoutes } from './epc/epc-routing';
```

- [ ] **Step 2: Replace individual EPC tab cases with `<EPCRoutes />`**

```tsx
// Replace lines for 'projects', 'gantt', 'discom' with:
{['projects', 'gantt', 'discom'].includes(currentTab) && (
  <EPCRoutes currentTab={currentTab} onTabChange={onTabChange} />
)}
```

- [ ] **Step 3: Remove unused EPC view imports from `AppErpRouter`**

Clean up imports for `ProjectTrackerView`, `GanttTimelineView`, `DiscomWorkflowView`.

- [ ] **Step 4: Verify TypeScript compiles and routing works**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/components/AppErpRouter.tsx
git commit -m "feat(epc): integrate EPCRoutes into AppErpRouter"
```

---

### Task 6: Verify Permission Scopes on EPC Routes

**Files:**
- Modify: `apps/web/src/components/epc/epc-routing.tsx`

**Interfaces:**
- Consumes: `RouteGuard` component, `ModuleCode.PROJECT`, `ModuleCode.ENGINEERING` from `shared-types`
- Produces: Correct permission checks on each EPC sub-route

- [ ] **Step 1: Ensure `ProjectTrackerView` route requires `project:view`**

```tsx
<RouteGuard routePath="/projects" requiredPermission="project:view">
```

- [ ] **Step 2: Ensure `GanttTimelineView` requires `project:view`**

- [ ] **Step 3: Ensure `DiscomWorkflowView` requires `project:view`**

- [ ] **Step 4: Verify `SolarEstimatorView` (engineering) still requires `engineering:sizing:simulate`**

- [ ] **Step 5: Run manual test: access each route with/without permissions**

Verify `RouteGuard` denies appropriately.

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/components/epc/epc-routing.tsx
git commit -m "feat(epc): verify permission scopes on EPC routes"
```

---

### Task 7: Add ErrorBoundary Integration Tests (Optional Spike)

**Files:**
- Create: `apps/web/src/components/epc/__tests__/epcService.test.ts`
- Create: `apps/web/src/components/epc/__tests__/epc-routing.test.tsx`

**Interfaces:**
- Consumes: `epcService`, `EPCRoutes`, Vitest/React Testing Library
- Produces: Test coverage for error propagation and routing

- [ ] **Step 1: Test `epcService` propagates 500 errors (no mock fallbacks)**

```typescript
test('getProjectList propagates 500 error', async () => {
  mockFetch.mockRejectedValue(new Error('500'));
  await expect(epcService.getProjectList()).rejects.toThrow('500');
});
```

- [ ] **Step 2: Test `EPCRoutes` renders correct view per tab**

```typescript
test('renders ProjectTrackerView for projects tab', () => {
  render(<EPCRoutes currentTab="projects" onTabChange={vi.fn()} />);
  expect(screen.getByText('EPC Project Tracker')).toBeInTheDocument();
});
```

- [ ] **Step 3: Run tests**

Run: `npm test -- epc`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/components/epc/__tests__/
git commit -m "test(epc): add integration tests for epcService and routing"
```