# 同城生活服务平台

杭州同城生活服务小程序平台，提供外卖配送、家政保洁、商家入驻等本地生活服务。

## 快速开始

### 1. 启动数据库（Docker）

```bash
docker-compose up -d
```

服务启动后：
- PostgreSQL: `localhost:5432` (用户名/密码: postgres/postgres)
- Redis: `localhost:6379`

### 2. 安装依赖

```bash
pnpm install
```

### 3. 填充演示数据

```bash
cd backend && npx tsx src/scripts/seeder.ts
```

### 4. 启动服务

```bash
# 后端API (端口9000)
pnpm dev:backend

# 管理后台 (端口5173)
pnpm dev:admin

# 用户端小程序 (需要HBuilderX)
pnpm dev:user

# 商家端小程序
pnpm dev:merchant
```

## 演示账号

| 角色 | 账号 | 密码/验证码 |
|------|------|-------------|
| 管理员 | admin | admin123 |
| 用户 | 13800138000 | 123456 |
| 商家 | 13900139000 | 123456 |

## 演示数据

运行Seeder后自动创建：

- **10个商家**：美食(4)、超市(2)、生鲜(2)、家政(2)
- **商品**：每个商家3-5个商品
- **服务**：保洁、维修、疏通、搬家
- **订单**：各状态订单示例

## 项目结构

```
eleme/
├── apps/
│   ├── user-app/          # 用户端小程序 (uni-app + Vue3)
│   ├── merchant-app/      # 商家端小程序 (uni-app + Vue3)
│   └── admin-web/         # 管理后台 (Vue3 + Element Plus)
├── backend/               # 后端API (Node.js + Express + TypeScript)
├── docker-compose.yml     # Docker服务配置
└── .planning/             # GSD规划文档
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 小程序前端 | uni-app + Vue3 + TypeScript |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | PostgreSQL + PostGIS |
| 缓存 | Redis |
| 实时通信 | Socket.io |
| 地图服务 | 腾讯地图 API |
| 管理后台 | Vue3 + Element Plus |

## 常用命令

```bash
# Docker操作
docker-compose ps           # 查看服务状态
docker-compose down         # 停止服务
docker-compose down -v      # 清除数据

# 数据库操作
docker exec -it eleme-postgres psql -U postgres -d eleme_local

# 演示数据
cd backend && npx tsx src/scripts/seeder.ts
```

## API文档

### 认证
- `POST /api/auth/wx-login` - 微信登录
- `POST /api/auth/phone-login` - 手机号登录
- `POST /api/auth/admin-login` - 管理员登录

### 商家
- `GET /api/merchants` - 商家列表
- `GET /api/merchants/:id` - 商家详情

### 商品
- `GET /api/products` - 商品列表
- `GET /api/products/:id` - 商品详情

### 购物车
- `GET /api/cart` - 购物车列表
- `POST /api/cart` - 添加商品
- `DELETE /api/cart/:id` - 删除商品

### 地址
- `GET /api/addresses` - 地址列表
- `POST /api/addresses` - 新增地址
- `PUT /api/addresses/:id` - 更新地址
- `DELETE /api/addresses/:id` - 删除地址

### 订单
- `GET /api/orders` - 订单列表
- `POST /api/orders` - 创建订单
- `POST /api/orders/:id/pay` - 支付订单
- `POST /api/orders/:id/cancel` - 取消订单
- `POST /api/orders/:id/review` - 评价订单

### 商家端
- `GET /api/shop/info` - 获取店铺信息
- `POST /api/shop/apply` - 申请入驻
- `GET /api/shop/products` - 商品列表
- `POST /api/shop/products` - 新增商品
- `GET /api/shop/stats` - 数据统计

### 管理后台
- `GET /api/admin/merchants` - 商家列表
- `POST /api/admin/merchants/:id/approve` - 审核通过
- `POST /api/admin/merchants/:id/reject` - 审核拒绝
- `GET /api/admin/orders` - 订单列表
- `GET /api/admin/stats` - 平台统计

## 验收标准

| 维度 | 状态 |
|------|------|
| 视觉现代化 | ✅ 首页/商家详情/订单页面重构 |
| 体验优化 | 🔵 核心流程≤5步 |
| 开箱即演示 | ✅ docker-compose + seeder |
| 预置数据 | ✅ 10商家+商品 |
| 稳定运行 | ✅ API正常响应 |