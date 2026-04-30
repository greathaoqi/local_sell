# 同城生活服务平台（Eleme Local）

> 杭州同城生活服务小程序平台

## 项目概述

- **目标城市**: 杭州
- **服务范围**: 同城配送、家政保洁、商家入驻
- **客户端**: 用户端小程序、商家端小程序、平台管理后台

## 技术栈

| 层级 | 技术 |
|------|------|
| 小程序前端 | uni-app + Vue3 + TypeScript |
| UI组件库 | uView UI |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | PostgreSQL |
| 缓存 | Redis |
| 实时通信 | Socket.io |
| 地图服务 | 腾讯地图 API |
| 管理后台 | Vue3 + Element Plus |

## 项目结构

```
eleme/
├── apps/
│   ├── user-app/          # 用户端小程序
│   ├── merchant-app/      # 商家端小程序
│   └── admin-web/         # 管理后台
├── packages/
│   ├── shared/            # 共享类型和工具
│   └── api-client/        # API客户端
├── backend/               # 后端服务
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── routes/
│   │   └── middleware/
│   └── tests/
└── .planning/             # GSD规划文档
```

## 开发规范

### Git提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式
refactor: 重构
test: 测试
chore: 构建/工具
```

### 分支策略

- `main` - 生产分支
- `develop` - 开发分支
- `feature/*` - 功能分支

## 常用命令

```bash
# 安装依赖
pnpm install

# 启动后端开发服务
pnpm dev:backend

# 启动用户端小程序
pnpm dev:user

# 启动商家端小程序
pnpm dev:merchant

# 启动管理后台
pnpm dev:admin

# 运行测试
pnpm test

# 代码检查
pnpm lint
```

## GSD工作流

本项目使用GSD（Get Shit Done）方法论:

1. **规划**: `.planning/ROADMAP.md` 定义阶段
2. **执行**: 每个阶段有明确的任务和验收标准
3. **验证**: 完成后验证需求满足

当前阶段查看 `.planning/STATE.md`
