# 同城生活服务平台（Eleme Local）

## What This Is

杭州同城生活服务小程序平台，提供外卖配送、家政保洁、商家入驻等本地生活服务。包含用户端小程序、商家端小程序、平台管理后台三个客户端。

## Core Value

用户能快速下单同城服务，商家能高效接单履约，平台能运营管理。

## Current Milestone: v1.1 产品演示就绪版

**Goal:** 将MVP升级为现代化、开箱即用的演示版本，达到视觉现代化、功能完善、演示友好

**Target features:**
- UI现代化升级（首页重构、商家详情页、订单页面、统一色彩体系）
- 功能体验优化（智能定位、搜索优化、商品规格选择、评价系统完善）
- 演示数据与环境（Seeder脚本、10商家+商品、演示账号）
- 细节打磨（性能优化、缓存策略、分享功能）

## Requirements

### Validated

- ✓ 用户端基础功能 — Phase 2
- ✓ 订单与支付流程 — Phase 3
- ✓ 家政服务预约 — Phase 4
- ✓ 商家端管理 — Phase 5
- ✓ 管理后台 — Phase 6

### Active

- [ ] 首页UI现代化：轮播Banner + 金刚区分类 + 瀑布流商家卡片
- [ ] 商家详情页重构：顶部店铺头图、商品分组Tab、底部购物车浮层
- [ ] 订单页面优化：卡片式订单列表、时间轴状态追踪
- [ ] 统一色彩体系（品牌蓝 #1890ff + 活力橙 #ff9500）
- [ ] 骨架屏加载占位、下拉刷新动效
- [ ] 空状态页面设计
- [ ] 智能定位：自动获取当前位置、推荐附近商家
- [ ] 搜索优化：搜索历史记录、热门搜索词
- [ ] 商品规格选择弹窗
- [ ] 订单状态实时推送展示
- [ ] 评价系统完善：星级评分 + 文字评价 + 图片上传
- [ ] 商家端：订单语音提醒
- [ ] 演示数据Seeder脚本
- [ ] 性能优化：图片懒加载、列表虚拟滚动

### Out of Scope

- 骑手端应用 — 商家自配送模式
- 真实微信支付 — 使用模拟支付
- 其他城市 — 仅限杭州

## Context

- 目标城市：杭州
- 商业项目，MVP已完成，进入演示版优化
- 小程序生态，需考虑微信审核要求
- Docker已配置，数据库和Redis已就绪

## Constraints

- **Tech Stack**: uni-app + Vue3 + TypeScript（小程序），Node.js + TypeScript（后端），PostgreSQL，Redis，Socket.io，腾讯地图API
- **Payment**: 暂无微信支付商户号，使用模拟支付
- **Delivery**: 商家自配送，无骑手端
- **Region**: 仅杭州区域

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| uni-app + Vue3 | 跨平台能力，团队熟悉 | ✓ Good |
| Node.js 后端 | 快速开发，生态丰富 | ✓ Good |
| PostgreSQL + PostGIS | 关系型数据，地理位置支持 | ✓ Good |
| Docker Compose | 一键启动演示环境 | — Pending |
| uView UI | 小程序组件库 | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-01 after milestone v1.1 start*