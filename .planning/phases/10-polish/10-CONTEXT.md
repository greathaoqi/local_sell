---
phase: 10-polish
created: 2026-05-02
status: planning
---

# Phase 10: 细节打磨

## Goal

性能优化和分享功能，提升用户体验品质感。

## Requirements

**PERF - 性能优化 (6项)**
- PERF-01: 商家列表图片懒加载
- PERF-02: 长列表虚拟滚动优化
- PERF-03: 支付成功页动画反馈
- PERF-04: 分类数据本地缓存
- PERF-05: 商家列表本地缓存（5分钟有效）
- PERF-06: 弱网提示和重试机制

**SHARE - 分享功能 (3项)**
- SHARE-01: 分享商家功能（微信分享卡片）
- SHARE-02: 分享商品功能
- SHARE-03: 分享订单功能

## Current Codebase State

### User App (apps/user-app)
- Homepage: pages/index/index.vue - 商家列表
- Merchant Detail: pages/merchant/detail.vue - 商品列表
- Order Pay: pages/order/pay.vue - 支付页面
- API: src/api/index.ts - 已有 request wrapper

### Merchant App (apps/merchant-app)
- Order List: pages/order/list.vue - 订单列表

### Backend
- Express + PostgreSQL + Redis
- Categories API: GET /api/categories
- Merchants API: GET /api/merchants

## Technical Decisions

### Image Lazy Loading (PERF-01)
- uni-app supports lazy-load via `lazy-load` attribute on `<image>`
- Works automatically for images in scroll-view

### Virtual Scroll (PERF-02)
- For merchant app order list with 100+ orders
- Use slice-based pagination instead of full virtualization
- uni-app doesn't have built-in virtual scroll

### Animation (PERF-03)
- CSS keyframes for success animation
- Lottie for complex animations (optional, may skip for simplicity)

### Caching (PERF-04, PERF-05)
- Use existing utils/storage.ts pattern
- Add timestamp check for cache validity
- Categories: permanent cache (rarely changes)
- Merchants: 5-minute TTL

### Network Handling (PERF-06)
- Wrap API calls with retry logic
- Show offline toast when network fails
- Use uni.onNetworkStatusChange

### WeChat Share (SHARE-01, 02, 03)
- Use onShareAppMessage lifecycle hook
- Return custom share card with title, path, imageUrl
- Share path includes query params for tracking

## Deferred Items

- Lottie animations (too complex for demo)
- Service worker caching (not supported in MP)
- Image compression on upload (no image upload yet)

## Plan Breakdown

**Plan 10-01: Performance - Image & List**
- PERF-01: Image lazy loading
- PERF-02: List pagination optimization
- Wave 1

**Plan 10-02: Performance - Cache & Network**
- PERF-04: Categories cache
- PERF-05: Merchants cache with TTL
- PERF-06: Network retry & offline handling
- Wave 2

**Plan 10-03: UX Polish**
- PERF-03: Payment success animation
- Wave 3

**Plan 10-04: Share Features**
- SHARE-01: Share merchant
- SHARE-02: Share product
- SHARE-03: Share order
- Wave 4

## Success Criteria

1. 商家列表图片延迟加载，首屏加载快
2. 订单列表分页加载，滚动流畅
3. 支付成功有动画反馈
4. 分类数据本地缓存，减少请求
5. 商家列表缓存5分钟有效
6. 弱网环境有提示和重试
7. 可分享商家、商品、订单到微信

---
*Context created: 2026-05-02*
