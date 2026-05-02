# Roadmap: 同城生活服务平台

**Created:** 2026-05-01
**Milestone:** v1.1 产品演示就绪版
**Total Phases:** 10 (M2: Phase 7-10)

---

## Phase Overview

| # | Phase | Goal | Requirements | Duration |
|---|-------|------|--------------|----------|
| 1 | 项目初始化 | 搭建项目骨架 | AUTH-01~04 | Done |
| 2 | 用户端基础 | 浏览和地址管理 | USER-01~05,10 | Done |
| 3 | 订单与支付 | 下单支付流程 | USER-06~09, ORDER, PAY | Done |
| 4 | 家政服务 | 家政预约功能 | USER-11, SERV | Done |
| 5 | 商家端 | 商家经营管理 | MERCH | Done |
| 6 | 管理后台 | 平台运营管理 | ADMIN | Done |
| 7 | UI现代化 | 视觉品质提升 | UI-01~12 | Done |
| 8 | 功能体验 | 核心流程优化 | UX-01~12 | In Progress |
| 9 | 演示数据 | 开箱即用数据 | DATA-01~07 | Done |
| 10 | 细节打磨 | 性能和分享 | PERF, SHARE | In Progress |

---

## Phase 7: UI现代化升级

**Goal:** 提升视觉品质，对标主流O2O平台

**Requirements:** UI-01, UI-02, UI-03, UI-04, UI-05, UI-06, UI-07, UI-08, UI-09, UI-10, UI-11, UI-12

**Status:** Complete

---

## Phase 8: 功能体验优化

**Goal:** 核心流程更顺滑，用户体验提升

**Requirements:** UX-01, UX-02, UX-03, UX-04, UX-05, UX-07, UX-08, UX-09, UX-10, UX-11

**Plans:** 5 plans in 4 waves

**Success Criteria:**
1. 用户打开小程序自动定位
2. 商家列表按距离排序
3. 搜索有历史和热门推荐
4. 商品规格选择弹窗可交互
5. 订单状态实时更新展示
6. 评价支持星级+文字

Plans:
- [x] 08-01-PLAN.md - API Wiring: authApi, orderApi, login page, wire pages to backend
- [x] 08-02-PLAN.md - Missing Pages: search, pay, review, track, service list
- [x] 08-03-PLAN.md - WebSocket: native WS server, user/merchant clients
- [x] 08-04-PLAN.md - Voice Notification: audio utility, notification sound
- [x] 08-05-PLAN.md - Spec Selector: product specification popup component

---

## Phase 9: 演示数据与环境

**Goal:** 开箱即演示，一键启动

**Requirements:** DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, DATA-06, DATA-07

**Status:** Complete

---

## Phase 10: 细节打磨

**Goal:** 性能优化和分享功能

**Requirements:** PERF-01, PERF-02, PERF-03, PERF-04, PERF-05, PERF-06, SHARE-01, SHARE-02, SHARE-03

**Status:** In Progress

**Plans:**
- [x] 10-01-PLAN.md - Image & List Performance: lazy loading, pagination
- [x] 10-02-PLAN.md - Cache & Network: categories/merchants cache, retry logic
- [ ] 10-03-PLAN.md - Payment Animation: success feedback
- [ ] 10-04-PLAN.md - Share Features: merchant/product/order sharing

---

## Dependency Graph

```
Phase 7 (UI现代化) - Done
    │
    └──→ Phase 8 (功能体验) - Complete
         │
         ├── Wave 1: 08-01 (API Wiring)
         │
         ├── Wave 2: 08-02 (Missing Pages), 08-05 (Spec Selector)
         │
         ├── Wave 3: 08-03 (WebSocket)
         │
         └── Wave 4: 08-04 (Voice Notification)
    │
    └──→ Phase 9 (演示数据) - Done
    │
    └──→ Phase 10 (细节打磨) - In Progress
             │
             ├── Wave 1: 10-01 (Image & List Performance)
             │
             ├── Wave 2: 10-02 (Cache & Network)
             │
             ├── Wave 3: 10-03 (Payment Animation)
             │
             └── Wave 4: 10-04 (Share Features)
```

---
*Roadmap updated: 2026-05-02 - Phase 10-02 Complete*
