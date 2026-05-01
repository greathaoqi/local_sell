# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

同城生活服务平台 (Eleme Local) - 杭州同城生活服务小程序平台，提供外卖配送、家政保洁、商家入驻等本地生活服务。

三端架构：
- **用户端小程序** (`apps/user-app`): 浏览、下单、支付、订单追踪
- **商家端小程序** (`apps/merchant-app`): 商品管理、接单、数据看板
- **管理后台** (`apps/admin-web`): 商家审核、订单管理、平台运营

## Development Commands

```bash
# 安装依赖
pnpm install

# 启动数据库 (Docker)
docker-compose up -d

# 后端服务 (端口9000)
pnpm dev:backend
cd backend && npx tsx watch src/index.ts

# 管理后台 (端口5173)
pnpm dev:admin
cd apps/admin-web && npx vite --host 0.0.0.0 --port 5173

# 小程序 (需要HBuilderX或微信开发者工具)
pnpm dev:user      # 用户端
pnpm dev:merchant  # 商家端

# 测试与检查
pnpm test
pnpm lint
```

## Architecture

### Backend (Node.js + Express + TypeScript)

```
backend/src/
├── config/       # 数据库、Redis、环境配置
├── types/        # 类型定义和Zod schemas
├── models/       # 数据模型 (user, merchant, order, product, etc.)
├── services/     # 业务逻辑层 (auth, order)
├── controllers/  # HTTP请求处理
├── routes/       # 路由定义
├── middleware/   # JWT认证中间件
└── index.ts      # 入口，Socket.io配置
```

**关键模式：**
- Model层：直接使用pg库查询，PostGIS处理地理位置
- Service层：复杂业务逻辑如订单创建、支付流程
- Controller层：请求验证、调用Service、返回响应
- 认证：JWT Bearer token，角色分为 `user` | `merchant` | `admin`

### API路由结构

```
/api/auth/*        - 认证登录 (公开)
/api/categories    - 分类列表 (公开)
/api/merchants/*   - 商家信息 (公开)
/api/products/*    - 商品信息 (公开)
/api/addresses/*   - 用户地址 (需user认证)
/api/cart/*        - 购物车 (需user认证)
/api/orders/*      - 订单 (需user认证)
/api/services/*    - 家政服务 (需user认证)
/api/shop/*        - 商家管理 (需user认证, 商家身份)
/api/admin/*       - 平台管理 (需admin认证)
```

### Frontend (uni-app + Vue3 / Vue3 + Element Plus)

**用户端/商家端小程序：**
- 使用 `uni-app` + `Vue3` + `Pinia`
- 页面在 `src/pages/`，配置在 `pages.json`
- API调用通过 `src/api/index.ts`

**管理后台：**
- `Vue3` + `Element Plus` + `Vue Router` + `Pinia`
- 路由守卫检查localStorage中的token
- Vite代理 `/api` 到后端

### Database (PostgreSQL + PostGIS)

数据库Schema在 `backend/src/config/init-db.sql`：

**核心表：**
- `users` - 用户 (openid/phone登录)
- `admins` - 管理员 (username/password)
- `merchants` - 商家 (location用PostGIS Point)
- `products` - 商品
- `orders` / `order_items` - 订单
- `payments` - 支付流水
- `addresses` - 用户地址
- `cart_items` - 购物车
- `service_categories` / `services` / `service_orders` - 家政服务

**地理位置：** 商家location字段使用 `GEOMETRY(Point, 4326)`，查询距离用 `ST_Distance`。

### Authentication Flow

```
用户端:
微信登录 → code换openid → 创建/查找user → JWT token (role: 'user')
手机登录 → 验证码验证 → 创建/查找user → JWT token (role: 'user')

商家端:
手机登录 → 获得user token → 申请入驻 → admin审核 → 成为商家

管理后台:
管理员登录 → admin表验证 → JWT token (role: 'admin')
```

### Real-time Communication

Socket.io在 `backend/src/index.ts` 配置：

```typescript
// 客户端加入订单房间
socket.emit('join-order', orderId)

// 服务端推送订单状态
io.to(`order:${orderId}`).emit('order-status', { orderId, status, timestamp })
```

## Default Credentials

- 管理员: `admin` / `admin123`
- PostgreSQL: `postgres` / `postgres`
- Redis: 无密码

## Environment Variables

后端 `.env` 配置：

```
PORT=9000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/eleme_local
REDIS_URL=redis://localhost:6379
JWT_SECRET=eleme-local-jwt-secret-key-2024
WX_APPID=your_wechat_appid
WX_SECRET=your_wechat_secret
TENCENT_MAP_KEY=your_tencent_map_key
```

## Important Files

- `.planning/ROADMAP.md` - 开发阶段规划
- `.planning/STATE.md` - 当前进度
- `docker-compose.yml` - PostgreSQL + Redis配置
- `backend/src/config/init-db.sql` - 数据库初始化脚本