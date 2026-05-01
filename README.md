# 同城生活服务平台

杭州同城生活服务小程序平台，提供外卖配送、家政保洁、商家入驻等本地生活服务。

## 快速开始

### 1. 启动数据库（Docker）

```bash
# 启动 PostgreSQL + Redis
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f postgres
```

服务启动后：
- PostgreSQL: `localhost:5432` (用户名/密码: postgres/postgres)
- Redis: `localhost:6379`
- 数据库会自动执行初始化脚本

### 2. 安装依赖

```bash
pnpm install
```

### 3. 启动后端服务

```bash
pnpm dev:backend
```

后端API运行在 http://localhost:3000

### 4. 启动前端服务

```bash
# 用户端小程序
pnpm dev:user

# 商家端小程序
pnpm dev:merchant

# 管理后台
pnpm dev:admin
```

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

## 默认账号

- 管理员: `admin` / `admin123`

## 常用命令

```bash
# 停止Docker服务
docker-compose down

# 清除数据重新初始化
docker-compose down -v
docker-compose up -d

# 查看数据库
docker exec -it eleme-postgres psql -U postgres -d eleme_local

# 查看Redis
docker exec -it eleme-redis redis-cli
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
- `PUT /api/cart/:id/quantity` - 更新数量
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
