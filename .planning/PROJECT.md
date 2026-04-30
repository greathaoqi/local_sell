# 同城生活服务平台（Eleme Local）

## What This Is

杭州同城生活服务小程序平台，提供外卖配送、家政保洁、商家入驻等本地生活服务。包含用户端小程序、商家端小程序、平台管理后台三个客户端。

## Core Value

用户能快速下单同城服务，商家能高效接单履约，平台能运营管理。

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] 用户端小程序：浏览商品、下单、模拟支付、订单追踪、评价
- [ ] 商家端小程序：商品管理、接单、营业设置、数据看板
- [ ] 平台管理后台：商家审核、订单管理、结算、数据监控
- [ ] 同城配送服务（商家自配送）
- [ ] 家政保洁服务预约
- [ ] 商家入驻审核流程

### Out of Scope

- 骑手端应用 — 商家自配送模式
- 真实微信支付 — 使用模拟支付
- 其他城市 — 仅限杭州

## Context

- 目标城市：杭州
- 商业项目，新代码库
- 小程序生态，需考虑微信审核要求

## Constraints

- **Tech Stack**: uni-app + Vue3 + TypeScript（小程序），Node.js + TypeScript（后端），PostgreSQL，Redis，Socket.io，腾讯地图API
- **Payment**: 暂无微信支付商户号，使用模拟支付
- **Delivery**: 商家自配送，无骑手端
- **Region**: 仅杭州区域

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| uni-app + Vue3 | 跨平台能力，团队熟悉 | — Pending |
| Node.js 后端 | 快速开发，生态丰富 | — Pending |
| PostgreSQL | 关系型数据，ACID保障 | — Pending |
| 模拟支付 | 无商户号限制 | — Pending |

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
*Last updated: 2026-04-30 after initialization*
