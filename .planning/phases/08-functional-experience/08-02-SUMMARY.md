---
phase: 08-functional-experience
plan: 02
subsystem: user-app
tags: [pages, search, payment, review, tracking, services]
dependencies:
  requires: [08-01]
  provides: [search-history, payment-flow, review-submission, delivery-tracking, service-listing]
  affects: [user-app]
tech-stack:
  added: []
  patterns: [vue3-composition-api, local-storage, debounced-search, timeline-visualization]
key-files:
  created:
    - apps/user-app/src/utils/storage.ts
    - apps/user-app/src/pages/search/index.vue
    - apps/user-app/src/pages/order/pay.vue
    - apps/user-app/src/pages/order/review.vue
    - apps/user-app/src/pages/order/track.vue
    - apps/user-app/src/pages/service/list.vue
  modified:
    - apps/user-app/src/pages.json
decisions:
  - Local storage for search history (no backend sync - deferred per CONTEXT.md)
  - Mock payment methods (WeChat Pay, Alipay) - no real payment integration
  - Mock courier data in tracking (no real courier system)
  - Service providers use mock data (backend endpoints not fully implemented)
metrics:
  duration: 7 minutes
  tasks-completed: 6
  files-created: 6
  files-modified: 1
  completed-date: 2026-05-02
---

# Phase 08 Plan 02: Missing Pages Summary

## One-liner

Created 5 essential user journey pages with local storage, mock payment, star ratings, delivery timeline visualization, and service provider listing.

## What Was Done

### Task 1: Storage Utility (apps/user-app/src/utils/storage.ts)

- Created `getSearchHistory()`, `addSearchHistory()`, `clearSearchHistory()` functions
- Added generic `getStorage`, `setStorage`, `removeStorage` helpers
- Limited search history to 10 items max

### Task 2: Search Page (apps/user-app/src/pages/search/index.vue)

- Auto-focus search input with back button
- Search history display from local storage
- Clear history with confirmation modal
- Results tabs: Merchants / Products
- 300ms debounce on search input
- Real-time search via `merchantApi.list({ keyword })` and `productApi.list({ keyword })`
- EmptyState component when no results
- Navigate to merchant/product details on click

### Task 3: Payment Page (apps/user-app/src/pages/order/pay.vue)

- Load order details via `orderApi.detail(id)`
- Order summary: merchant, items, total
- Payment method selection: WeChat Pay, Alipay (mock)
- Process payment via `orderApi.pay(id)`
- Success modal with animation and vibration
- Redirect to order detail after payment

### Task 4: Review Page (apps/user-app/src/pages/order/review.vue)

- 5-star rating component with visual feedback
- Quick tags: 味道好, 配送快, 服务好, 性价比高, 包装好, 分量足
- Toggle tag selection
- Text input textarea with 500 char limit
- Combine tags and text for review submission
- Submit via `orderApi.review(id, { rating, review })`
- Success toast and navigate back

### Task 5: Delivery Tracking Page (apps/user-app/src/pages/order/track.vue)

- Timeline visualization: 已下单 → 商家接单 → 制作中 → 配送中 → 已送达
- Status mapping from order.status
- Courier info card with mock data
- Contact courier button
- Estimated arrival time display
- Refresh status button
- Order info summary

### Task 6: Service List Page (apps/user-app/src/pages/service/list.vue)

- Category tabs: 全部, 保洁服务, 家电维修, 搬家服务, 家政服务, 美容美发
- Provider cards: name, rating, service count, price range
- Service tags on each provider
- Contact and Book buttons (placeholder)
- Filter by category from query parameter
- Mock provider data

## Deviations from Plan

### Auto-fixed Issues

**None** - Plan executed exactly as written.

### Deferred Items

Per CONTEXT.md, the following were intentionally NOT implemented:

- Image upload for reviews (backend needs file storage)
- Hot search terms backend API (currently missing)
- Search history sync to backend (local storage only)
- Map integration for delivery tracking

## Key Decisions

1. **Local Storage Only for Search History** - No backend sync per deferred items in CONTEXT.md
2. **Mock Payment Methods** - WeChat Pay and Alipay as placeholders, no real payment integration
3. **Mock Courier Data** - No real courier system, using placeholder courier info
4. **Mock Service Providers** - Backend endpoints for services not fully implemented, using static mock data

## Integration Points

| Page | API Endpoint | Status |
|------|--------------|--------|
| Search | GET /merchants?keyword=xxx | Active |
| Search | GET /products?keyword=xxx | Active |
| Payment | POST /orders/:id/pay | Active |
| Review | POST /orders/:id/review | Active |
| Track | GET /orders/:id | Active |
| Service | GET /services | Mock data |

## Files Created/Modified

| File | Lines | Purpose |
|------|-------|---------|
| apps/user-app/src/utils/storage.ts | 80 | Local storage utilities |
| apps/user-app/src/pages/search/index.vue | 577 | Search page with history |
| apps/user-app/src/pages/order/pay.vue | 507 | Payment method selection |
| apps/user-app/src/pages/order/review.vue | 366 | Star rating and review |
| apps/user-app/src/pages/order/track.vue | 604 | Delivery timeline |
| apps/user-app/src/pages/service/list.vue | 448 | Service providers listing |
| apps/user-app/src/pages.json | +20 | Route registration |

## Verification Results

All automated verification checks passed:

- `getSearchHistory` found in search/index.vue (2 occurrences)
- `orderApi.pay` found in order/pay.vue (1 occurrence)
- `orderApi.review` found in order/review.vue (1 occurrence)
- `timeline` found in order/track.vue (21 occurrences)
- `serviceCategories` found in service/list.vue (2 occurrences)
- `pages/search/index` found in pages.json (1 occurrence)
- `pages/order/pay` found in pages.json (1 occurrence)

## Self-Check: PASSED

- All 6 files created exist
- All 7 commits recorded in git log
- All verification commands pass
