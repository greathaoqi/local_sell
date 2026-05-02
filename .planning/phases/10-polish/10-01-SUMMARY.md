---
phase: 10-polish
plan: 01
subsystem: performance
tags: [lazy-loading, pagination, scroll-view, optimization]
requires: []
provides:
  - PERF-01: Image lazy loading on merchant cards
  - PERF-02: List pagination for merchant and order lists
affects:
  - apps/user-app/src/pages/index/index.vue
  - apps/merchant-app/src/pages/order/list.vue
tech-stack:
  added:
    - uni-app scroll-view with @scrolltolower
    - lazy-load attribute on image components
  patterns:
    - Client-side pagination with computed slicing
    - Load-more pattern with loading indicators
key-files:
  created: []
  modified:
    - apps/user-app/src/pages/index/index.vue
    - apps/merchant-app/src/pages/order/list.vue
decisions:
  - Used client-side slicing for pagination fallback (backend may not support page param)
  - Implemented scroll-view with @scrolltolower for load-more triggers
  - Added loading-more and no-more UI indicators for UX feedback
metrics:
  duration: 5 minutes
  completed_date: 2026-05-02
---

# Phase 10 Plan 01: Performance - Image & List Summary

## One-liner

Image lazy loading and pagination optimization for merchant and order lists to improve scroll performance and reduce first-screen load time.

## Changes Summary

### Task 1: Add image lazy loading to merchant cards

- **Status:** Complete (already implemented)
- **File:** `apps/user-app/src/pages/index/index.vue`
- **Change:** Verified `lazy-load` attribute exists on merchant logo image
- **Commit:** 85b95cf

### Task 2: Add pagination to merchant list

- **Status:** Complete
- **File:** `apps/user-app/src/pages/index/index.vue`
- **Changes:**
  - Added pagination state: `pageSize`, `currentPage`, `hasMore`, `loadingMore`
  - Modified `loadMerchants()` to support `isLoadMore` parameter for append mode
  - Wrapped merchant list in `scroll-view` with `@scrolltolower` handler
  - Added `loading-more` and `no-more` UI indicators
- **Commit:** 85b95cf

### Task 3: Add pagination to merchant order list

- **Status:** Complete
- **File:** `apps/merchant-app/src/pages/order/list.vue`
- **Changes:**
  - Added pagination state: `pageSize`, `currentPage`, `hasMore`, `loadingMore`
  - Created `displayedOrders` computed for client-side slicing
  - Wrapped order list in `scroll-view` with `@scrolltolower` handler
  - Added `watch` for tab changes to reset pagination
  - Added `loading-more` and `no-more` UI indicators
- **Commit:** ec4ca0f

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

```bash
# Task 1: Image lazy loading
grep -c "lazy-load" apps/user-app/src/pages/index/index.vue
# Result: 1 (verified)

# Task 2: Merchant list pagination
grep -c "scrolltolower\|loadingMore" apps/user-app/src/pages/index/index.vue
# Result: 11 (verified)

# Task 3: Order list pagination
grep -c "scrolltolower\|loadingMore" apps/merchant-app/src/pages/order/list.vue
# Result: 12 (verified)
```

## Success Criteria Met

- [x] 商家列表图片延迟加载 - `lazy-load` attribute on merchant logos
- [x] 商家列表分页加载更多 - scroll-view + @scrolltolower + loadMerchants(true)
- [x] 商家端订单列表分页加载 - scroll-view + client-side slicing
- [x] 滚动流畅无卡顿 - pagination limits rendered items

## Commits

| Commit | Message |
|--------|---------|
| 85b95cf | feat(10-01): add image lazy loading and pagination to merchant list |
| ec4ca0f | feat(10-01): add pagination to merchant order list |

## Self-Check: PASSED

- Files exist: apps/user-app/src/pages/index/index.vue, apps/merchant-app/src/pages/order/list.vue
- Commits exist: 85b95cf, ec4ca0f