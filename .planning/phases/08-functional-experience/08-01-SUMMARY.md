---
phase: 08-functional-experience
plan: 01
subsystem: user-app
tags: [api-wiring, authentication, login, orders, merchants]
dependency_graph:
  requires:
    - backend-auth-api
    - backend-order-api
    - backend-merchant-api
  provides:
    - user-authentication
    - real-order-flow
    - location-based-merchants
  affects:
    - user-app
tech-stack:
  added:
    - authApi module
    - orderApi module
    - JWT token storage
    - uni.getLocation for positioning
  patterns:
    - API response mapping
    - Error handling with fallback
key-files:
  created:
    - apps/user-app/src/pages/login/index.vue
  modified:
    - apps/user-app/src/api/index.ts
    - apps/user-app/src/pages.json
    - apps/user-app/src/pages/index/index.vue
    - apps/user-app/src/pages/order/list.vue
    - apps/user-app/src/pages/order/confirm.vue
decisions:
  - Added fallback mock data for merchants when API fails, ensuring demo readiness
  - Login page positioned as first route but not forced on app start
  - Token check redirects to login on protected pages (order list, confirm)
metrics:
  duration: ~15 minutes
  tasks_completed: 5
  files_modified: 6
  commits: 5
---

# Phase 8 Plan 01: API Wiring Summary

## One-liner

Wired user-app pages to real backend APIs with authentication, enabling phone login, real orders, and location-based merchant discovery.

## Changes Made

### Task 1: Add authApi and orderApi modules
- Added `authApi` module with `phoneLogin`, `sendCode`, `wxLogin`, `me` endpoints
- Added `orderApi` module with `list`, `detail`, `create`, `pay`, `cancel`, `review` endpoints
- Both modules use existing `request` wrapper with automatic JWT token injection

### Task 2: Create login page
- Created `apps/user-app/src/pages/login/index.vue`
- Phone input with 11-digit validation
- SMS code input with 60-second countdown timer
- Integration with `authApi.phoneLogin` and `authApi.sendCode`
- Token storage in `uni.setStorageSync('token')`
- WeChat login button for mini program environment
- Demo hint showing SMS code is `123456`
- Added route to `pages.json`

### Task 3: Wire order list page
- Imported `orderApi` from api module
- Replaced mock data with `orderApi.list()` call
- Added token check on mount - redirects to login if missing
- Updated `cancelOrder` to call `orderApi.cancel()`
- Maps backend response fields to frontend order structure

### Task 4: Wire order confirm page
- Imported `cartApi`, `addressApi`, `orderApi`
- Loads cart items and addresses from real APIs
- Submit order via `orderApi.create()`
- Clears cart after successful order creation
- Token check on mount with redirect to login
- Added submitting state to prevent double-clicks

### Task 5: Wire homepage merchants
- Added `locationCoords` state for lat/lng coordinates
- Calls `merchantApi.list()` with location parameters
- Gets current location on mount via `uni.getLocation`
- Updated `chooseLocation` to set coordinates and reload merchants
- Maps backend merchant data to frontend structure
- Fallback to mock data if API fails (demo resilience)

## Deviations from Plan

None - plan executed exactly as written.

## Verification

All automated verifications passed:
- `authApi` and `orderApi` exported from api/index.ts
- Login page exists with `phoneLogin` integration
- `orderApi` imported in order list page
- `orderApi.create` called in order confirm page
- `merchantApi.list` called in homepage

## Commits

| Commit | Description |
|--------|-------------|
| 64247a8 | Add authApi and orderApi modules to user-app API |
| cbee323 | Create login page with phone + SMS authentication |
| 5d53be5 | Wire order list page to backend API |
| 0e66cdb | Wire order confirm page to backend APIs |
| 9ee5621 | Wire homepage merchants to backend API with location |

## Key Files

- **apps/user-app/src/api/index.ts** - Added authApi and orderApi modules
- **apps/user-app/src/pages/login/index.vue** - New login page with phone/SMS auth
- **apps/user-app/src/pages.json** - Added login route
- **apps/user-app/src/pages/order/list.vue** - Wired to real order API
- **apps/user-app/src/pages/order/confirm.vue** - Wired to cart, address, order APIs
- **apps/user-app/src/pages/index/index.vue** - Wired to merchant API with location

## Next Steps

- Run backend server with `pnpm dev:backend`
- Open user-app in WeChat DevTools
- Test login flow with phone `13800138000` and code `123456`
- Verify merchants load with distance from backend
- Test order creation flow end-to-end

## Self-Check: PASSED

- [x] All 5 files exist and modified correctly
- [x] All 5 commits present in git history
- [x] authApi and orderApi exported from api/index.ts
- [x] Login page has phoneLogin integration
- [x] Order pages use orderApi
- [x] Homepage uses merchantApi.list
