# Requirements: 同城生活服务平台（Eleme Local）

**Defined:** 2026-04-30
**Core Value:** 用户能快速下单同城服务，商家能高效接单履约，平台能运营管理

## v1 Requirements

### AUTH - 认证授权

- [ ] **AUTH-01**: 用户可通过微信授权一键登录
- [ ] **AUTH-02**: 商家可通过手机号+验证码登录
- [ ] **AUTH-03**: 管理员可通过账号密码登录后台
- [ ] **AUTH-04**: 登录态持久化，支持Token刷新

### USER - 用户端功能

- [ ] **USER-01**: 用户可浏览首页推荐商家和服务
- [ ] **USER-02**: 用户可搜索商家、商品、服务
- [ ] **USER-03**: 用户可查看商家详情（商品、评价、资质）
- [ ] **USER-04**: 用户可浏览商品分类和商品详情
- [ ] **USER-05**: 用户可添加商品到购物车
- [ ] **USER-06**: 用户可提交订单并选择配送地址
- [ ] **USER-07**: 用户可进行模拟支付
- [ ] **USER-08**: 用户可查看订单状态和配送进度
- [ ] **USER-09**: 用户可对订单进行评价
- [ ] **USER-10**: 用户可管理收货地址
- [ ] **USER-11**: 用户可预约家政保洁服务

### MERCH - 商家端功能

- [ ] **MERCH-01**: 商家可申请入驻（提交资质信息）
- [ ] **MERCH-02**: 商家可管理店铺信息（营业时间、配送范围）
- [ ] **MERCH-03**: 商家可管理商品分类
- [ ] **MERCH-04**: 商家可上下架商品
- [ ] **MERCH-05**: 商家可接收并处理订单（接单、拒单、完成）
- [ ] **MERCH-06**: 商家可查看订单列表和详情
- [ ] **MERCH-07**: 商家可查看经营数据看板（营业额、订单量）
- [ ] **MERCH-08**: 商家可管理营业状态（营业中/休息中）

### ADMIN - 平台管理后台

- [ ] **ADMIN-01**: 管理员可审核商家入驻申请
- [ ] **ADMIN-02**: 管理员可查看和管理所有订单
- [ ] **ADMIN-03**: 管理员可管理商家（启用/禁用）
- [ ] **ADMIN-04**: 管理员可查看平台数据统计
- [ ] **ADMIN-05**: 管理员可管理服务类目
- [ ] **ADMIN-06**: 管理员可处理用户投诉

### ORDER - 订单系统

- [ ] **ORDER-01**: 订单创建、支付、取消、完成状态流转
- [ ] **ORDER-02**: 订单超时自动取消
- [ ] **ORDER-03**: 订单实时状态推送（Socket.io）
- [ ] **ORDER-04**: 订单配送距离计算（腾讯地图API）

### PAY - 支付系统

- [ ] **PAY-01**: 模拟支付流程（创建、确认、回调）
- [ ] **PAY-02**: 支付状态查询
- [ ] **PAY-03**: 支付记录和流水

### SERVICE - 家政服务

- [ ] **SERV-01**: 服务项目展示和分类
- [ ] **SERV-02**: 服务预约下单
- [ ] **SERV-03**: 服务订单管理
- [ ] **SERV-04**: 服务人员展示（可选）

## v2 Requirements

Deferred to future release.

### NOTIF - 消息通知

- **NOTIF-01**: 小程序模板消息推送
- **NOTIF-02**: 短信通知

### COUPON - 优惠券

- **COUP-01**: 优惠券发放和领取
- **COUP-02**: 优惠券核销

### SETTLE - 结算系统

- **SETT-01**: 商家账单生成
- **SETT-02**: 商家提现申请

## Out of Scope

| Feature | Reason |
|---------|--------|
| 骑手端应用 | 商家自配送模式，无独立骑手 |
| 真实微信支付 | 暂无商户号，使用模拟支付 |
| 其他城市 | 仅限杭州区域运营 |
| 客服IM系统 | 复杂度高，v2考虑 |
| 营销活动系统 | 非核心，后续迭代 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| USER-01 | Phase 2 | Pending |
| USER-02 | Phase 2 | Pending |
| USER-03 | Phase 2 | Pending |
| USER-04 | Phase 2 | Pending |
| USER-05 | Phase 2 | Pending |
| USER-06 | Phase 3 | Pending |
| USER-07 | Phase 3 | Pending |
| USER-08 | Phase 3 | Pending |
| USER-09 | Phase 3 | Pending |
| USER-10 | Phase 2 | Pending |
| USER-11 | Phase 4 | Pending |
| MERCH-01 | Phase 5 | Pending |
| MERCH-02 | Phase 5 | Pending |
| MERCH-03 | Phase 5 | Pending |
| MERCH-04 | Phase 5 | Pending |
| MERCH-05 | Phase 5 | Pending |
| MERCH-06 | Phase 5 | Pending |
| MERCH-07 | Phase 5 | Pending |
| MERCH-08 | Phase 5 | Pending |
| ADMIN-01 | Phase 6 | Pending |
| ADMIN-02 | Phase 6 | Pending |
| ADMIN-03 | Phase 6 | Pending |
| ADMIN-04 | Phase 6 | Pending |
| ADMIN-05 | Phase 6 | Pending |
| ADMIN-06 | Phase 6 | Pending |
| ORDER-01 | Phase 3 | Pending |
| ORDER-02 | Phase 3 | Pending |
| ORDER-03 | Phase 3 | Pending |
| ORDER-04 | Phase 3 | Pending |
| PAY-01 | Phase 3 | Pending |
| PAY-02 | Phase 3 | Pending |
| PAY-03 | Phase 3 | Pending |
| SERV-01 | Phase 4 | Pending |
| SERV-02 | Phase 4 | Pending |
| SERV-03 | Phase 4 | Pending |
| SERV-04 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 40 total
- Mapped to phases: 40
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-30*
*Last updated: 2026-04-30 after initial definition*
