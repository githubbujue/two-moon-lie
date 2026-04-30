# 梅花易数 AI 占卜系统 - 架构设计

> 本文档描述了系统的整体架构设计和技术选型。

## 目录

- [系统概述](#系统概述)
- [技术架构](#技术架构)
- [项目结构](#项目结构)
- [核心模块设计](#核心模块设计)
- [数据库设计](#数据库设计)
- [API 设计](#api-设计)
- [策略模式](#策略模式)
- [部署架构](#部署架构)

---

## 系统概述

### 项目背景

梅花易数是中国传统占卜方法之一，相传为宋代邵雍（康节先生）所创。本系统将传统占卜与现代 AI 技术结合，提供智能化的占卜体验。

### 核心功能

- 🔮 **梅花易数起卦**: 输入三个数字，自动计算卦象
- 🤖 **AI 智能解读**: 基于大语言模型生成卦象解读
- 📜 **历史记录管理**: 保存和管理占卜记录
- 💬 **追问对话**: 与 AI 深入探讨卦象含义

---

## 技术架构

### 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                      客户端 (Browser)                     │
│                   React + Ant Design                      │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP/HTTPS
┌─────────────────────────▼───────────────────────────────┐
│                      API 网关 (Nginx)                     │
│                  负载均衡 / 静态资源服务                    │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────┐
│                    后端服务 (Node.js)                     │
│                   Express + TypeScript                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │  认证模块   │  │  占卜模块   │  │   AI 模块   │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│  ┌─────────────────────────────────────────────────┐     │
│  │              策略层 (Strategy Pattern)          │     │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐        │     │
│  │  │ 梅花易数  │ │  六爻    │ │  八字    │        │     │
│  │  └──────────┘ └──────────┘ └──────────┘        │     │
│  └─────────────────────────────────────────────────┘     │
└─────────────────────────┬───────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
    ┌──────────┐    ┌──────────┐    ┌──────────┐
    │  MySQL   │    │ OpenAI   │    │   Redis  │
    │ (Prisma) │    │   API    │    │ (可选)   │
    └──────────┘    └──────────┘    └──────────┘
```

### 技术选型

#### 前端

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.x | UI 框架 |
| Vite | 5.x | 构建工具 |
| TypeScript | 5.x | 类型系统 |
| Ant Design | 5.x | UI 组件库 |
| React Router | 6.x | 路由管理 |
| Zustand | 5.x | 状态管理 |
| Axios | 1.x | HTTP 客户端 |

#### 后端

| 技术 | 版本 | 说明 |
|------|------|------|
| Node.js | 18+ | 运行时 |
| Express | 4.x | Web 框架 |
| TypeScript | 5.x | 类型系统 |
| Prisma | 5.x | ORM |
| MySQL | 8.x | 数据库 |
| JWT | - | 认证 |
| bcrypt | - | 密码加密 |

---

## 项目结构

```
meihua-divination/
├── backend/                      # 后端项目
│   ├── src/
│   │   ├── constants/            # 常量定义
│   │   │   └── hexagrams.ts      # 卦象数据
│   │   ├── middleware/           # 中间件
│   │   │   ├── auth.ts           # 认证中间件
│   │   │   ├── errorHandler.ts   # 错误处理
│   │   │   └── logger.ts         # 日志中间件
│   │   ├── routes/               # 路由
│   │   │   ├── auth.ts           # 认证路由
│   │   │   └── divination.ts     # 占卜路由
│   │   ├── services/             # 服务层
│   │   │   └── aiService.ts      # AI 服务
│   │   ├── strategies/           # 占卜策略
│   │   │   ├── IDivinationStrategy.ts  # 策略接口
│   │   │   ├── StrategyFactory.ts      # 策略工厂
│   │   │   ├── meihua/           # 梅花易数
│   │   │   ├── liuyao/           # 六爻（预留）
│   │   │   └── bazi/             # 八字（预留）
│   │   ├── types/                # 类型定义
│   │   ├── utils/                # 工具函数
│   │   └── index.ts              # 入口文件
│   ├── prisma/
│   │   └── schema.prisma          # 数据库 Schema
│   └── package.json
│
├── frontend/                     # 前端项目
│   ├── src/
│   │   ├── components/           # 组件
│   │   │   ├── HexagramDisplay.tsx    # 卦象展示
│   │   │   ├── ChatBox.tsx            # 对话组件
│   │   │   └── TiYongDisplay.tsx      # 体用展示
│   │   ├── layouts/              # 布局
│   │   │   └── MainLayout.tsx
│   │   ├── pages/                # 页面
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Home.tsx
│   │   │   ├── History.tsx
│   │   │   └── Divination/
│   │   │       ├── index.tsx
│   │   │       ├── MeiHuaPage.tsx
│   │   │       └── ResultPage.tsx
│   │   ├── services/             # API 服务
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   └── divination.ts
│   │   ├── utils/                # 工具
│   │   │   └── auth.ts           # 认证工具
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── README.md
├── TODO.md
├── API.md
└── ARCHITECTURE.md
```

---

## 核心模块设计

### 1. 策略模式

系统采用策略模式设计占卜算法，便于扩展新的占卜方式。

```typescript
// 策略接口
interface IDivinationStrategy {
  divine(input: any): any;           // 执行占卜
  getName(): string;                 // 获取策略名称
  getDescription(): string;          // 获取策略描述
  interpret(result: any): string;    // 解读卦象
}

// 具体策略
class MeiHuaStrategy implements IDivinationStrategy {
  divine(input: number[]): MeiHuaResult {
    // 梅花易数算法实现
  }
  // ...
}

// 策略工厂
class StrategyFactory {
  static getStrategy(name: string): IDivinationStrategy {
    // 返回对应策略实例
  }
}
```

**扩展方式**:

1. 创建新策略类实现 `IDivinationStrategy`
2. 在 `StrategyFactory` 中注册
3. 添加对应路由

### 2. 认证系统

使用 JWT 进行无状态认证：

```typescript
// 登录流程
1. 用户提交用户名密码
2. 后端验证并生成 JWT
3. 返回 token 给前端
4. 前端存储 token
5. 后续请求携带 token
6. 中间件验证 token
```

### 3. AI 服务

封装 OpenAI 风格 API：

```typescript
class AIService {
  // 解读卦象
  async interpretHexagram(hexagram: Hexagram): Promise<string>
  
  // 对话续写
  async chat(question: string, history: Conversation[]): Promise<string>
}
```

---

## 数据库设计

### ER 图

```
┌─────────────┐       ┌─────────────────────┐
│    User     │──────<│  DivinationRecord   │
│─────────────│   1:N │─────────────────────│
│ id          │       │ id                   │
│ username    │       │ userId (FK)          │
│ email       │       │ method               │
│ passwordHash│       │ inputData (JSON)     │
│ createdAt   │       │ resultData (JSON)    │
│ updatedAt   │       │ interpretation       │
└─────────────┘       │ conversations (JSON) │
                      │ createdAt           │
                      │ updatedAt           │
                      └─────────────────────┘
```

### 表结构

#### users

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| username | VARCHAR(50) | 用户名，唯一 |
| email | VARCHAR(100) | 邮箱，唯一 |
| password_hash | VARCHAR(255) | 加密密码 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### divination_records

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| user_id | INT | 用户ID，外键 |
| method | VARCHAR(20) | 占卜方法 |
| input_data | JSON | 输入数据 |
| result_data | JSON | 结果数据 |
| interpretation | TEXT | AI解读 |
| conversations | JSON | 对话历史 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

---

## API 设计

### RESTful 规范

- `GET` - 查询资源
- `POST` - 创建资源
- `PUT/PATCH` - 更新资源
- `DELETE` - 删除资源

### 统一响应格式

```typescript
// 成功
{
  code: 200,
  message: 'success',
  data: { ... }
}

// 错误
{
  code: 400,
  message: '错误信息',
  error: 'ErrorType'
}
```

详见 [API.md](./API.md)

---

## 部署架构

### 开发环境

```
┌─────────────┐      ┌─────────────┐
│  Frontend   │      │   Backend   │
│  localhost  │      │  localhost  │
│   :5173     │─────>│   :3000     │
└─────────────┘      └──────┬──────┘
                            │
                            ▼
                       ┌─────────┐
                       │  MySQL  │
                       │ localhost│
                       └─────────┘
```

### 生产环境

```
                         ┌─────────────┐
                         │   Browser   │
                         └──────┬──────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────┐
│                    Nginx (80/443)                   │
│            静态资源 / 负载均衡 / SSL 终结              │
└───────────────────────┬─────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
  ┌───────────┐   ┌───────────┐   ┌───────────┐
  │ Frontend  │   │  Backend  │   │  Backend  │
  │  (PM2)    │   │   (PM2)   │   │   (PM2)   │
  └───────────┘   └─────┬─────┘   └─────┬─────┘
                         │               │
                         └───────┬───────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
              ┌─────────┐              ┌─────────┐
              │  MySQL  │              │  Redis  │
              │ (RDS)   │              │ (Cache) │
              └─────────┘              └─────────┘
```

---

## 安全考虑

1. **密码安全**: 使用 bcrypt 加密
2. **认证**: JWT + 过期时间
3. **输入验证**: 所有输入参数验证
4. **SQL注入**: 使用 Prisma ORM 防止
5. **XSS**: React 默认转义
6. **CORS**: 限制跨域来源

---

## 性能优化

1. **前端**:
   - Vite 快速热更新
   - Ant Design 按需加载
   - 路由懒加载

2. **后端**:
   - 数据库索引
   - 连接池复用
   - 响应缓存

3. **AI 服务**:
   - 对话历史截断
   - 超时处理
   - 重试机制

---

## 未来扩展

1. **占卜方式**: 六爻、八字、奇门遁甲等
2. **社交功能**: 分享卦象、社区讨论
3. **会员系统**: 付费解读、专属功能
4. **数据分析**: 运势统计、趋势分析
