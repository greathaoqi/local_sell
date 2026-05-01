# Roadmap: 同城生活服务平台

**Created:** 2026-05-01
**Milestone:** v1.1 产品演示就绪版
**Total Phases:** 10 (M2: Phase 7-10)

---

## Phase Overview

| # | Phase | Goal | Requirements | Duration |
|---|-------|------|--------------|----------|
| 1 | 项目初始化 | 搭建项目骨架 | AUTH-01~04 | ✓ Done |
| 2 | 用户端基础 | 浏览和地址管理 | USER-01~05,10 | ✓ Done |
| 3 | 订单与支付 | 下单支付流程 | USER-06~09, ORDER, PAY | ✓ Done |
| 4 | 家政服务 | 家政预约功能 | USER-11, SERV | ✓ Done |
| 5 | 商家端 | 商家经营管理 | MERCH | ✓ Done |
| 6 | 管理后台 | 平台运营管理 | ADMIN | ✓ Done |
| 7 | UI现代化 | 视觉品质提升 | UI-01~12 | 2 days |
| 8 | 功能体验 | 核心流程优化 | UX-01~12 | 2 days |
| 9 | 演示数据 | 开箱即用数据 | DATA-01~07 | 1 day |
| 10 | 细节打磨 | 性能和分享 | PERF, SHARE | 1 day |

---

## Phase 7: UI现代化升级

**Goal:** 提升视觉品质，对标主流O2O平台

**Requirements:** UI-01, UI-02, UI-03, UI-04, UI-05, UI-06, UI-07, UI-08, UI-09, UI-10, UI-11, UI-12

**Success Criteria:**
1. 首页展示轮播Banner和金刚区分类
2. 商家详情页有店铺头图和商品Tab
3. 订单页面使用卡片和时间轴设计
4. 统一品牌色彩体系应用
5. 骨架屏和空状态页面展示

**Tasks:**
- [ ] 首页重构：Banner组件、金刚区组件、瀑布流商家卡片
- [ ] 商家详情页：店铺头图区域、商品分组Tab、购物车浮层
- [ ] 订单页面：卡片式订单列表、时间轴状态组件
- [ ] 设计色彩变量文件（SCSS）
- [ ] 骨架屏组件开发
- [ ] 下拉刷新组件集成
- [ ] 空状态页面（EmptyState组件）

**UI hint:** yes

---

## Phase 8: 功能体验优化

**Goal:** 核心流程更顺滑，用户体验提升

**Requirements:** UX-01, UX-02, UX-03, UX-04, UX-05, UX-06, UX-07, UX-08, UX-09, UX-10, UX-11, UX-12

**Success Criteria:**
1. 用户打开小程序自动定位
2. 商家列表按距离排序
3. 搜索有历史和热门推荐
4. 商品规格选择弹窗可交互
5. 订单状态实时更新展示
6. 评价支持星级+文字+图片

**Tasks:**
- [ ] 微信定位API集成（wx.getLocation）
- [ ] 商家列表距离排序算法
- [ ] 搜索历史本地存储
- [ ] 热门搜索词后台配置接口
- [ ] 商品规格选择弹窗组件
- [ ] Socket.io前端集成（订单状态监听）
- [ ] 评价组件：星级选择、文字输入、图片上传
- [ ] 商家端：新订单WebSocket监听、语音提醒

**UI hint:** yes

---

## Phase 9: 演示数据与环境

**Goal:** 开箱即演示，一键启动

**Requirements:** DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, DATA-06, DATA-07

**Success Criteria:**
1. docker-compose up 启动完整环境
2. 10个商家数据预置
3. 每商家有5-10个商品
4. 各状态订单数据覆盖
5. 演示账号说明清晰

**Tasks:**
- [ ] 编写Seeder脚本（backend/src/scripts/seeder.ts）
- [ ] 创建10商家数据（含真实杭州坐标）
- [ ] 创建商家商品数据（含图片URL）
- [ ] 创建服务类目和项目
- [ ] 创建模拟订单数据
- [ ] 更新README演示指南
- [ ] 验证一键启动流程

**UI hint:** no

---

## Phase 10: 细节打磨

**Goal:** 性能优化和分享功能

**Requirements:** PERF-01, PERF-02, PERF-03, PERF-04, PERF-05, PERF-06, SHARE-01, SHARE-02, SHARE-03

**Success Criteria:**
1. 商家列表图片懒加载生效
2. 长列表滚动流畅
3. 支付成功有动画反馈
4. 分类/商家数据有缓存
5. 分享功能可用

**Tasks:**
- [ ] 图片懒加载组件（lazy-image）
- [ ] 虚拟列表组件集成
- [ ] 支付成功页动画
- [ ] 分类数据本地缓存策略
- [ ] 弱网状态提示组件
- [ ] 微信分享功能集成

**UI hint:** yes

---

## Dependency Graph

```
Phase 7 (UI现代化)
    │
    └──→ Phase 8 (功能体验) [可并行部分]
    │
    └──→ Phase 9 (演示数据) [独立]
    │
    └──→ Phase 10 (细节打磨) [依赖 Phase 7, 8]
```

---
*Roadmap created: 2026-05-01*
*Previous milestone: v1.0 MVP (Phase 1-6 complete)*