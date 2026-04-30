# 梅花易数 AI 占卜系统 - API 文档

> 本文档详细描述了系统所有 API 接口的请求和响应格式。

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **认证方式**: JWT Bearer Token
- **通用响应格式**:

```json
{
  "code": 200,
  "message": "success",
  "data": { ... }
}
```

- **错误响应格式**:

```json
{
  "code": 400,
  "message": "错误信息",
  "error": "Error Type"
}
```

---

## 认证接口

### 1. 用户注册

**POST** `/api/auth/register`

**请求体**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 (3-20字符) |
| password | string | 是 | 密码 (6-20字符) |
| email | string | 否 | 邮箱 |

**请求示例**:

```json
{
  "username": "zhangsan",
  "password": "123456",
  "email": "zhangsan@example.com"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com"
    }
  }
}
```

---

### 2. 用户登录

**POST** `/api/auth/login`

**请求体**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

**响应示例**:

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "zhangsan",
      "email": "zhangsan@example.com"
    }
  }
}
```

---

### 3. 获取当前用户信息

**GET** `/api/auth/me`

**请求头**:

```
Authorization: Bearer <token>
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "zhangsan",
    "email": "zhangsan@example.com",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

## 占卜接口

### 4. 梅花易数起卦

**POST** `/api/divination/meihua`

**认证**: 需要

**请求头**:

```
Authorization: Bearer <token>
```

**请求体**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| numbers | number[] | 是 | 三个数字 (1-99) |

**请求示例**:

```json
{
  "numbers": [8, 24, 37]
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "起卦成功",
  "data": {
    "recordId": 1,
    "result": {
      "hexagram": "震乾",
      "fullName": "天雷无妄",
      "upperTrigram": {
        "name": "乾",
        "symbol": "☰",
        "wuXing": "金",
        "direction": "西北"
      },
      "lowerTrigram": {
        "name": "震",
        "symbol": "☳",
        "wuXing": "木",
        "direction": "东"
      },
      "movingLine": 3,
      "changingHexagram": "乾乾",
      "meaning": "天雷无妄：天雷滚动，无妄之象",
      "explanation": "上卦乾（数8，西北金）下卦震（数24，东木），三爻发动（数37），形成乾上震下3爻动之卦局。",
      "inputNumbers": [8, 24, 37]
    }
  }
}
```

---

### 5. 获取占卜方法列表

**GET** `/api/divination/methods`

**认证**: 不需要

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "methods": [
      {
        "method": "meihua",
        "name": "梅花易数",
        "description": "基于三个数字的传统占卜方法",
        "available": true
      },
      {
        "method": "liuyao",
        "name": "六爻占卜",
        "description": "使用铜钱或硬币的传统占卜方法",
        "available": false
      },
      {
        "method": "bazi",
        "name": "八字命理",
        "description": "根据出生年月日时分析命运",
        "available": false
      }
    ]
  }
}
```

---

### 6. 获取历史记录

**GET** `/api/divination/records`

**认证**: 需要

**查询参数**:

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码 (默认1) |
| pageSize | number | 否 | 每页数量 (默认10) |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 1,
        "method": "meihua",
        "inputData": {
          "number1": 8,
          "number2": 24,
          "number3": 37
        },
        "resultData": { ... },
        "interpretation": "这是一个关于...",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "pageSize": 10,
      "totalPages": 3
    }
  }
}
```

---

### 7. 获取单条记录

**GET** `/api/divination/records/:id`

**认证**: 需要

**路径参数**:

| 参数 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "record": {
      "id": 1,
      "method": "meihua",
      "inputData": { ... },
      "resultData": { ... },
      "interpretation": "这是一个关于...",
      "conversations": [
        { "role": "user", "content": "这个卦象意味着什么？" },
        { "role": "assistant", "content": "根据卦象分析..." }
      ],
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

---

### 8. 删除记录

**DELETE** `/api/divination/records/:id`

**认证**: 需要

**响应示例**:

```json
{
  "code": 200,
  "message": "删除成功",
  "data": null
}
```

---

### 9. AI 解读卦象

**POST** `/api/divination/:id/interpret`

**认证**: 需要

**路径参数**:

| 参数 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |

**响应示例**:

```json
{
  "code": 200,
  "message": "解读生成成功",
  "data": {
    "interpretation": "天雷无妄卦象显示，您近期运势处于一个关键转折点..."
  }
}
```

---

### 10. 追问对话

**POST** `/api/divination/:id/chat`

**认证**: 需要

**路径参数**:

| 参数 | 类型 | 说明 |
|------|------|------|
| id | number | 记录ID |

**请求体**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| question | string | 是 | 用户问题 |

**请求示例**:

```json
{
  "question": "这个卦象对我的事业有什么影响？"
}
```

**响应示例**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "answer": "从卦象来看，您的体卦为乾，用卦为震...",
    "conversations": [
      { "role": "user", "content": "这个卦象对我的事业有什么影响？" },
      { "role": "assistant", "content": "从卦象来看，您的体卦为乾..." }
    ]
  }
}
```

---

## 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证或认证失败 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 错误代码

| code | 说明 |
|------|------|
| 1001 | 用户名已存在 |
| 1002 | 用户名或密码错误 |
| 1003 | 令牌无效 |
| 1004 | 令牌已过期 |
| 2001 | 输入数字超出范围 |
| 2002 | 占卜方法不存在 |
| 3001 | 记录不存在 |
| 3002 | AI 服务调用失败 |

---

## 扩展新接口

如果要添加新的占卜方法（如六爻、八字），需要：

1. 在 `backend/src/strategies/` 下实现 `IDivinationStrategy` 接口
2. 在 `StrategyFactory` 中注册新策略
3. 在 `routes/divination.ts` 中添加对应路由
4. 前端在 `services/divination.ts` 中添加 API 调用

---
