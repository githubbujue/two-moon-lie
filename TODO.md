# 梅花易数 AI 占卜系统 - 开发任务列表

## 项目概览
- **项目名称**：MeiHua YiShu AI Divination System
- **技术栈**：React + Vite + TypeScript + Ant Design (前端) | Node.js + Express + TypeScript (后端) | MySQL + Prisma (数据库) | JWT (认证) | OpenAI-style API (AI)
- **开发周期**：约 40-50 个任务，预计 10-15 小时

---

## 阶段一：项目初始化与基础架构

### 1.1 后端项目初始化
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 1.1.1 | 初始化后端项目，配置 TypeScript | `backend/package.json`, `backend/tsconfig.json` | `ts-node-dev` 可运行，执行 `npm run dev` 无报错 |
| 1.1.2 | 安装后端依赖 (express, prisma, jsonwebtoken, bcrypt, cors, dotenv) | `backend/package.json` | 所有依赖安装成功，无版本冲突 |
| 1.1.3 | 创建 Express 应用入口，配置中间件 | `backend/src/index.ts` | 服务启动正常，/api/health 返回 200 |
| 1.1.4 | 配置环境变量模板 | `backend/.env.example` | 包含 PORT, DATABASE_URL, JWT_SECRET 等字段 |

### 1.2 前端项目初始化
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 1.2.1 | 使用 Vite 创建 React + TypeScript 项目 | `frontend/` | `npm run dev` 正常启动，无编译错误 |
| 1.2.2 | 安装前端依赖 (antd, react-router-dom, axios, dayjs) | `frontend/package.json` | 所有依赖安装成功 |
| 1.2.3 | 配置路径别名 (@/) | `frontend/vite.config.ts`, `frontend/tsconfig.json` | `@/components/Button` 等路径可正常 import |
| 1.2.4 | 配置 Ant Design 按需加载 | `frontend/vite.config.ts` | Antd 组件可正常渲染，CSS 按需加载 |

### 1.3 数据库与 Prisma 配置
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 1.3.1 | 创建 Prisma Schema (User 模型已有) | `backend/prisma/schema.prisma` | `prisma validate` 通过 |
| 1.3.2 | 新增 DivinationRecord 模型 | `backend/prisma/schema.prisma` | Schema 验证通过，包含 method, inputData, resultData, interpretation 字段 |
| 1.3.3 | 生成 Prisma Client | `backend/src/generated/prisma/` | `npx prisma generate` 成功执行 |
| 1.3.4 | 执行数据库迁移 | MySQL 数据库 | `npx prisma migrate dev` 成功，表结构正确创建 |

---

## 阶段二：后端核心 - 认证系统

### 2.1 用户认证 API
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 2.1.1 | 创建用户注册接口 | `backend/src/routes/auth.ts`, `backend/src/controllers/userController.ts` | POST /api/auth/register 返回 token，密码加密存储 |
| 2.1.2 | 创建用户登录接口 | `backend/src/routes/auth.ts` | POST /api/auth/login 返回 JWT token |
| 2.1.3 | 创建 JWT 中间件 | `backend/src/middleware/auth.ts` | 验证 token 有效性，失败返回 401 |
| 2.1.4 | 创建获取当前用户信息接口 | `backend/src/routes/auth.ts` | GET /api/auth/me 返回用户信息 |
| 2.1.5 | 后端 API 统一响应格式 | `backend/src/utils/response.ts` | 所有接口返回 `{code, message, data}` 格式 |
| 2.1.6 | 编写后端认证接口测试用例 | `backend/src/__tests__/auth.test.ts` (可选) | 使用 curl/postman 测试注册、登录流程正常 |

---

## 阶段三：前端核心 - 认证与布局

### 3.1 前端认证页面
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 3.1.1 | 创建登录页面 | `frontend/src/pages/Login.tsx` | 包含用户名/密码表单，登录按钮 |
| 3.1.2 | 创建注册页面 | `frontend/src/pages/Register.tsx` | 包含用户名/密码/确认密码表单 |
| 3.1.3 | 集成 Ant Design Form 验证 | `frontend/src/pages/Login.tsx`, `Register.tsx` | 表单验证规则生效（必填、密码匹配等） |
| 3.1.4 | 编写 API 请求服务 | `frontend/src/services/api.ts` | 封装 axios，包含 baseURL、token 自动附加 |
| 3.1.5 | 实现登录/注册逻辑 | `frontend/src/pages/Login.tsx`, `Register.tsx` | 调用后端 API，登录成功跳转主页，失败显示错误 |

### 3.2 前端路由与布局
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 3.2.1 | 配置 React Router 路由 | `frontend/src/router/index.tsx` | 路由守卫：未登录重定向到登录页 |
| 3.2.2 | 创建主布局组件 | `frontend/src/layouts/MainLayout.tsx` | 包含 Header (Logo + 用户信息 + 退出) 和内容区域 |
| 3.2.3 | 创建 Header 组件 | `frontend/src/components/Header.tsx` | 显示 Logo、当前用户名、退出按钮 |
| 3.2.4 | 实现 Token 存储与自动登录 | `frontend/src/utils/auth.ts` | 使用 localStorage 存储 token，刷新页面保持登录状态 |

---

## 阶段四：后端核心 - 梅花易数起卦逻辑

### 4.1 梅花易数算法实现
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 4.1.1 | 创建梅花易数策略接口 | `backend/src/strategies/IDivinationStrategy.ts` | 定义 `calculate(input)` 和 `interpret(result)` 接口 |
| 4.1.2 | 实现卦象常量定义 | `backend/src/constants/hexagrams.ts` | 包含八卦名称、卦象符号(⚊⚋)、64 卦数据 |
| 4.1.3 | 实现上卦/下卦计算逻辑 | `backend/src/strategies/meihua/calculator.ts` | 数字转卦的核心算法：上卦=(数字1+数字2)%8 |
| 4.1.4 | 实现动爻计算逻辑 | `backend/src/strategies/meihua/calculator.ts` | 动爻=(数字1+数字2+数字3)%6，范围1-6 |
| 4.1.5 | 实现本卦生成逻辑 | `backend/src/strategies/meihua/calculator.ts` | 合成上卦+下卦+动爻，生成完整卦象 |
| 4.1.6 | 实现互卦计算逻辑 | `backend/src/strategies/meihua/calculator.ts` | 计算上互卦和下互卦 |
| 4.1.7 | 实现变卦计算逻辑 | `backend/src/strategies/meihua/calculator.ts` | 根据动爻变化生成变卦 |
| 4.1.8 | 实现体用分析逻辑 | `backend/src/strategies/meihua/calculator.ts` | 分析体卦、用卦、变卦的三者关系（生克比和） |
| 4.1.9 | 整合为完整起卦方法 | `backend/src/strategies/meihua/MeiHuaStrategy.ts` | 输入3个数字，输出完整卦象数据对象 |
| 4.1.10 | 编写起卦算法单元测试 | `backend/src/strategies/meihua/__tests__/calculator.test.ts` | 测试边界值：0、负数、超大数；验证卦象正确性 |

### 4.2 梅花易数 API
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 4.2.1 | 创建占卜路由 | `backend/src/routes/divination.ts` | 路由前缀 /api/divination |
| 4.2.2 | 创建起卦接口 | `backend/src/routes/divination.ts` | POST /api/divination/meihua，输入数字，输出卦象 |
| 4.2.3 | 创建策略工厂 | `backend/src/strategies/StrategyFactory.ts` | 根据 method 参数返回对应策略实例 |
| 4.2.4 | 添加输入验证 | `backend/src/middleware/validation.ts` | 验证输入数字范围（建议 1-99） |

---

## 阶段五：后端核心 - AI 解读服务

### 5.1 AI 服务层
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 5.1.1 | 创建 AI 服务配置 | `backend/src/services/aiService.ts` | 封装 OpenAI 风格 API 调用，配置 model、temperature |
| 5.1.2 | 设计卦象解读 Prompt 模板 | `backend/src/prompts/hexagramInterpretation.ts` | Prompt 包含卦象信息、体用关系，引导通俗易懂解读 |
| 5.1.3 | 实现卦象解读方法 | `backend/src/services/aiService.ts` | 调用 AI API，传入卦象数据，返回解读文本 |
| 5.1.4 | 实现对话续写方法 | `backend/src/services/aiService.ts` | 支持对话历史，追加用户问题，返回 AI 回答 |
| 5.1.5 | 添加错误处理与重试 | `backend/src/services/aiService.ts` | API 超时处理、Rate Limit 处理、重试机制 |
| 5.1.6 | 配置环境变量 | `backend/.env` | 包含 OPENAI_API_KEY, OPENAI_BASE_URL |

### 5.2 AI 相关 API
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 5.2.1 | 创建 AI 解读接口 | `backend/src/routes/divination.ts` | POST /api/divination/:id/interpret，生成并保存解读 |
| 5.2.2 | 创建追问对话接口 | `backend/src/routes/divination.ts` | POST /api/divination/:id/chat，传入问题，返回 AI 回答 |

---

## 阶段六：前端核心 - 占卜功能

### 6.1 占卜入口页
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 6.1.1 | 创建占卜方式选择页面 | `frontend/src/pages/Divination.tsx` | 展示多种占卜方式卡片 |
| 6.1.2 | 实现占卜方式卡片组件 | `frontend/src/components/DivinationCard.tsx` | 支持已实现/未实现状态，未实现灰色不可点击 |
| 6.1.3 | 创建梅花易数起卦页面 | `frontend/src/pages/Divination/MeiHua.tsx` | 输入 3 个数字的表单 |
| 6.1.4 | 编写起卦页面交互逻辑 | `frontend/src/pages/Divination/MeiHua.tsx` | 表单验证，提交后调用 API，显示加载状态 |

### 6.2 卦象结果展示页
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 6.2.1 | 创建卦象展示组件 | `frontend/src/components/HexagramDisplay.tsx` | 显示卦名、卦象符号（本卦、上卦、下卦、动爻） |
| 6.2.2 | 实现卦象符号渲染 | `frontend/src/components/HexagramDisplay.tsx` | 将卦象数据渲染为爻线（⚊阴⚋阳），支持横排/竖排 |
| 6.2.3 | 创建体用关系展示组件 | `frontend/src/components/TiYongDisplay.tsx` | 展示体卦、用卦、变卦及其生克关系 |
| 6.2.4 | 创建卦象详情页面 | `frontend/src/pages/Divination/Result.tsx` | 整合所有展示组件，显示完整卦象信息 |
| 6.2.5 | 实现 AI 解读展示区域 | `frontend/src/pages/Divination/Result.tsx` | 显示 AI 生成的通俗解读文本，支持加载中状态 |
| 6.2.6 | 集成卦象 API 服务 | `frontend/src/services/hexagram.ts` | 封装起卦、获取结果、AI 解读接口调用 |

---

## 阶段七：历史记录功能

### 7.1 历史记录 API
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 7.1.1 | 创建获取历史记录接口 | `backend/src/routes/divination.ts` | GET /api/divination/history，返回用户所有记录 |
| 7.1.2 | 创建获取单条记录接口 | `backend/src/routes/divination.ts` | GET /api/divination/:id，返回指定记录详情 |
| 7.1.3 | 创建删除记录接口 | `backend/src/routes/divination.ts` | DELETE /api/divination/:id，软删除或硬删除 |
| 7.1.4 | 添加分页支持 | `backend/src/routes/divination.ts` | GET /api/divination/history?page=1&pageSize=10 |

### 7.2 历史记录页面
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 7.2.1 | 创建历史记录页面 | `frontend/src/pages/History.tsx` | 展示用户所有占卜记录列表 |
| 7.2.2 | 实现记录列表组件 | `frontend/src/components/HistoryList.tsx` | 包含日期、方法、简要结果，点击跳转详情 |
| 7.2.3 | 实现 Ant Design Table 表格 | `frontend/src/components/HistoryList.tsx` | 支持分页、筛选（按日期、方法） |
| 7.2.4 | 实现删除确认弹窗 | `frontend/src/components/HistoryList.tsx` | 使用 Modal.confirm 确认删除 |
| 7.2.5 | 集成历史记录 API 服务 | `frontend/src/services/divination.ts` | 封装获取列表、获取详情、删除接口 |

---

## 阶段八：追问对话功能

### 8.1 追问对话 API
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 8.1.1 | 创建保存对话记录表 | `backend/prisma/schema.prisma` | DivinationRecord 添加 conversations JSON 字段 |
| 8.1.2 | 实现对话历史追加逻辑 | `backend/src/routes/divination.ts` | chat 接口保存用户问题和 AI 回答到 conversations |

### 8.2 追问对话前端
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 8.2.1 | 创建对话组件 | `frontend/src/components/ChatBox.tsx` | 支持消息列表、输入框、发送按钮 |
| 8.2.2 | 实现消息气泡样式 | `frontend/src/components/ChatBox.tsx` | 用户消息右侧蓝色，AI 消息左侧灰色 |
| 8.2.3 | 集成对话 API 调用 | `frontend/src/components/ChatBox.tsx` | 发送问题后调用 /api/divination/:id/chat |
| 8.2.4 | 添加流式输出效果（可选）| `frontend/src/components/ChatBox.tsx` | AI 回复逐字显示，提升体验 |

---

## 阶段九：扩展性架构

### 9.1 策略模式完善
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 9.1.1 | 创建六爻策略骨架 | `backend/src/strategies/liuyao/LiuYaoStrategy.ts` | 实现接口方法，暂返回"未实现"提示 |
| 9.1.2 | 创建八字策略骨架 | `backend/src/strategies/bazi/BaZiStrategy.ts` | 实现接口方法，暂返回"未实现"提示 |
| 9.1.3 | 更新前端占卜卡片 | `frontend/src/components/DivinationCard.tsx` | 读取后端可用方法列表，动态渲染卡片状态 |

### 9.2 数据库扩展
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 9.2.1 | 迁移数据库 | `backend/prisma/schema.prisma` | `npx prisma migrate dev` 执行成功 |
| 9.2.2 | 更新数据库类型 | `backend/src/generated/prisma/` | `npx prisma generate` 执行成功 |

---

## 阶段十：收尾与优化

### 10.1 代码质量
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 10.1.1 | 配置 ESLint + Prettier | `frontend/`, `backend/` | 代码格式化，风格统一 |
| 10.1.2 | 统一错误处理 | `backend/src/middleware/errorHandler.ts` | 全局异常捕获，返回统一错误响应 |
| 10.1.3 | 添加请求日志 | `backend/src/middleware/logger.ts` | 记录所有 API 请求的 method、path、耗时 |

### 10.2 文档与 README
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 10.2.1 | 编写项目 README | `README.md` | 包含项目介绍、技术栈、快速启动、环境变量说明 |
| 10.2.2 | 编写 API 文档 | `API.md` | 使用 Markdown 描述所有接口的请求/响应格式 |
| 10.2.3 | 编写架构设计文档 | `ARCHITECTURE.md` | 描述项目结构、策略模式、数据库设计 |

### 10.3 部署准备
| 任务 | 内容 | 文件/模块 | 完成标准 |
|------|------|-----------|----------|
| 10.3.1 | 配置前后端生产构建 | `frontend/vite.config.ts`, `backend/package.json` | `npm run build` 成功，生成 dist/ |
| 10.3.2 | 创建 Docker 配置（可选） | `Dockerfile`, `docker-compose.yml` | 容器化部署支持 |

---

## 任务统计

| 阶段 | 任务数 | 预估时间 |
|------|--------|----------|
| 一、项目初始化 | 7 | ~1.5h |
| 二、认证系统 | 6 | ~1.5h |
| 三、前端布局 | 4 | ~1h |
| 四、起卦算法 | 10 | ~2.5h |
| 五、AI 服务 | 6 | ~1.5h |
| 六、占卜功能 | 6 | ~2h |
| 七、历史记录 | 5 | ~1h |
| 八、追问对话 | 4 | ~1h |
| 九、扩展性 | 3 | ~0.5h |
| 十、收尾优化 | 3 | ~1h |
| **总计** | **54** | **~13.5h** |

---

## 执行建议

1. **每个任务完成后**：运行相关测试，手动验证功能正常
2. **每个阶段完成后**：整体测试该阶段功能，确保无回归
3. **代码规范**：遵循 ESLint + Prettier 配置，保持代码风格统一
4. **Git 提交**：建议每 2-3 个任务提交一次，commit message 清晰描述完成内容
