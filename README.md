# 梅花易数 AI 占卜系统

> 基于梅花易数算法的智能占卜平台，支持数字起卦、AI 智能解读、历史记录管理和追问对话功能。

## 项目简介

本系统是一个完整的全栈占卜应用，采用前后端分离架构。核心功能包括：

- 🔮 **梅花易数起卦**：输入三个数字，自动计算卦象、体用关系、互卦和变卦
- 🤖 **AI 智能解读**：基于大语言模型，生成通俗易懂的卦象解读
- 📜 **历史记录管理**：保存每次占卜记录，随时回顾历史
- 💬 **追问对话**：在卦象解读后继续追问，深入理解卦象含义
- 🏗️ **扩展性架构**：采用策略模式，便于后续扩展六爻、八字等其他占卜方式

## 技术栈

### 前端
- **框架**：React 18 + Vite
- **语言**：TypeScript
- **UI 库**：Ant Design 5
- **路由**：React Router 6
- **HTTP 客户端**：Axios

### 后端
- **运行时**：Node.js
- **框架**：Express
- **语言**：TypeScript
- **ORM**：Prisma
- **数据库**：MySQL
- **认证**：JWT (jsonwebtoken)
- **AI**：OpenAI 风格 API

## 项目结构

```
├── backend/                    # 后端项目
│   ├── src/
│   │   ├── controllers/       # 控制器
│   │   ├── routes/            # 路由
│   │   ├── middleware/        # 中间件
│   │   ├── services/          # 服务层（AI 服务）
│   │   ├── strategies/        # 占卜策略（梅花易数、六爻、八字等）
│   │   │   ├── meihua/        # 梅花易数实现
│   │   │   ├── liuyao/        # 六爻（预留）
│   │   │   └── bazi/          # 八字（预留）
│   │   ├── constants/         # 常量定义（卦象数据等）
│   │   ├── utils/             # 工具函数
│   │   └── index.ts           # 入口文件
│   ├── prisma/
│   │   └── schema.prisma      # 数据库 Schema
│   └── package.json
│
├── frontend/                   # 前端项目
│   ├── src/
│   │   ├── pages/             # 页面组件
│   │   ├── components/        # 通用组件
│   │   ├── services/          # API 服务
│   │   ├── utils/             # 工具函数
│   │   ├── layouts/           # 布局组件
│   │   ├── router/            # 路由配置
│   │   └── App.tsx            # 根组件
│   └── package.json
│
├── README.md                   # 项目说明文档
├── TODO.md                     # 开发任务列表
├── API.md                      # API 接口文档
└── ARCHITECTURE.md             # 架构设计文档
```

## 快速启动

### 环境要求

- Node.js >= 18.x
- MySQL >= 8.0
- npm 或 yarn

### 1. 克隆项目

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. 配置后端

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，配置以下变量：
# - DATABASE_URL: MySQL 连接字符串
# - JWT_SECRET: JWT 密钥（建议使用随机字符串）
# - PORT: 后端服务端口（默认 3000）
# - OPENAI_API_KEY: OpenAI API Key
# - OPENAI_BASE_URL: OpenAI API 地址（可选，默认官方）
```

### 3. 配置数据库

```bash
# 确保 MySQL 服务运行中，并创建空数据库
mysql -u root -p
CREATE DATABASE meihua_divination CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 执行数据库迁移
npx prisma migrate dev --name init

# 生成 Prisma Client
npx prisma generate
```

### 4. 启动后端

```bash
npm run dev
```

后端服务将运行在 http://localhost:3000

### 5. 配置前端

```bash
cd ../frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将运行在 http://localhost:5173

### 6. 访问应用

在浏览器中打开 http://localhost:5173，注册账号后即可开始使用。

## 环境变量说明

### 后端 (.env)

| 变量名 | 必填 | 说明 | 示例 |
|--------|------|------|------|
| `DATABASE_URL` | 是 | MySQL 连接地址 | `mysql://user:password@localhost:3306/meihua_divination` |
| `JWT_SECRET` | 是 | JWT 签名密钥 | `your-super-secret-key` |
| `PORT` | 否 | 服务端口，默认 3000 | `3000` |
| `OPENAI_API_KEY` | 是 | OpenAI API Key | `sk-xxxxx` |
| `OPENAI_BASE_URL` | 否 | API 地址，默认官方 | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | 否 | AI 模型，默认 gpt-3.5-turbo | `gpt-3.5-turbo` |

## 主要功能

### 梅花易数起卦

1. 进入"起卦"页面，选择"梅花易数"
2. 输入三个 1-99 的数字
3. 系统自动计算：
   - 本卦（上卦 + 下卦）
   - 动爻（第几爻发动）
   - 互卦（上互卦 + 下互卦）
   - 变卦（动爻变化后的卦）
   - 体用关系（体卦、用卦、变卦的生克比和）
4. AI 自动生成解读文本

### 历史记录

- 在"历史"页面查看所有占卜记录
- 支持按日期筛选
- 点击记录可查看详细卦象和解读
- 支持删除记录

### 追问对话

- 在卦象结果页面底部
- 可以继续向 AI 提问关于当前卦象的问题
- AI 会结合上下文给出回答

## 开发指南

### 添加新的占卜方式

1. 在 `backend/src/strategies/` 下创建新目录（如 `liuyao/`）
2. 实现 `IDivinationStrategy` 接口
3. 在 `StrategyFactory` 中注册新策略
4. 前端添加对应的占卜卡片

### 核心接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/divination/meihua` - 梅花易数起卦
- `GET /api/divination/history` - 获取历史记录
- `POST /api/divination/:id/chat` - 追问对话

详见 [API.md](./API.md)

## 许可证

MIT License

## 联系方式

如有问题或建议，请提交 Issue。
