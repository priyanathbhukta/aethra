# Phase 1 – Foundation Implementation Plan

## Repository Restructure (Follows FRD Section 9)

Your current structure has `apps/web` but the FRD specifies three separate applications. Here's the recommended restructure:

### Current Structure
```
D:/ather/
├── apps/
│   ├── web/           (existing)
│   ├── mobile/        (existing)
│   ├── web-bff/       (existing)
│   ├── mobile-bff/    (existing)
│   └── api-gateway/   (existing)
├── packages/
│   └── shared-types/
└── ...
```

### Target Structure (Per FRD Section 7 & 9)
```
D:/ather/
├── apps/
│   ├── main-website/  (aethra.in - port 3000)
│   ├── vendor-portal/ (vendor.aethra.in - port 3001)
│   ├── admin-portal/  (admin.aethra.in - port 3002)
│   ├── api/           (api.aethra.in - port 4000)
│   └── identity/      (internal - port 4001)
├── packages/
│   ├── shared-ui/
│   ├── shared-types/
│   ├── api-client/
│   ├── validation/
│   └── permissions/
└── ...
```

## Phase 1 Tasks

### 1. Repository Setup
```bash
# Create application directories
npx create-react-app apps/main-website --template typescript
npx create-react-app apps/vendor-portal --template typescript
npx create-react-app apps/admin-portal --template typescript
npx create-nest-cli apps/api
npx create-nest-cli apps/identity
```

### 2. Shared Packages Setup
Create `packages/shared-types/package.json`:
```json
{
  "name": "@aethra/shared-types",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "dev": "tsc -p tsconfig.dev.json --watch"
  }
}
```

### 3. Package.json Workspaces Configuration
Update root `package.json`:
```json
{
  "workspaces": [
    "apps/*",
    "packages/*"
  ]
}
```

### 4. Development Port Configuration
Each application needs its own dev config:
- **main-website**: port 3000
- **vendor-portal**: port 3001
- **admin-portal**: port 3002
- **api**: port 4000
- **identity**: port 4001

### 5. Vite Configuration Templates
Create `vite.config.ts` for each frontend with different base paths:
- main-website: `/assets/`
- vendor-portal: `/assets/`
- admin-portal: `/assets/`

### 6. ESLint/Prettier Configuration
Create shared `.eslintrc.cjs` and `.prettierrc` at root level.

### 7. TypeScript Configuration
Configure `tsconfig.json` with proper path aliases:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@aethra/shared-types/*": ["packages/shared-types/src/*"],
      "@aethra/shared-ui/*": ["packages/shared-ui/src/*"]
    }
  }
}
```

## Current Assessment

Your existing `apps/web` is actually quite well-structured for Phase 2-5 development. The refactoring I did (splitting into AppErpRouter, fixing bugs) moves you toward a production-ready codebase.

## Recommendation

Given you already have a working `apps/web`:
1. **Option A**: Rename `apps/web` → `apps/vendor-portal` and update port to 3001
2. **Option B**: Keep `apps/web` as vendor-portal and create new apps for main-website and admin-portal as needed

The current implementation with subdomain routing in `apps/web` is innovative but the FRD specifies **three separate applications**. Would you like me to:
- Restructure into separate applications?
- Continue enhancing the current `apps/web` as your vendor-portal?
- Create the main-website and admin-portal applications?

This is a significant architectural decision that affects your timeline and approach to Phase 2 security foundation.