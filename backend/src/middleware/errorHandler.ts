import { Request, Response, NextFunction } from 'express';

/**
 * 自定义错误类型
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 验证错误
 */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

/**
 * 认证错误
 */
export class AuthError extends AppError {
  constructor(message: string = '认证失败') {
    super(message, 401);
  }
}

/**
 * 权限错误
 */
export class ForbiddenError extends AppError {
  constructor(message: string = '权限不足') {
    super(message, 403);
  }
}

/**
 * 未找到资源错误
 */
export class NotFoundError extends AppError {
  constructor(message: string = '资源不存在') {
    super(message, 404);
  }
}

/**
 * 统一错误响应格式
 */
interface ErrorResponse {
  code: number;
  message: string;
  error?: string;
  stack?: string;
}

/**
 * 错误处理中间件
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 默认错误状态
  let statusCode = 500;
  let message = '服务器内部错误';
  let error = 'Internal Server Error';
  let stack: string | undefined;

  // 根据错误类型设置状态码和消息
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    error = err.name;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = '无效的认证令牌';
    error = 'Invalid Token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = '认证令牌已过期';
    error = 'Token Expired';
  }

  // 在开发环境下返回错误堆栈
  if (process.env.NODE_ENV === 'development') {
    stack = err.stack;
  }

  // 记录错误日志
  console.error(`[${new Date().toISOString()}] Error:`, {
    statusCode,
    message,
    path: req.path,
    method: req.method,
    stack: err.stack
  });

  // 发送错误响应
  const response: ErrorResponse = {
    code: statusCode,
    message,
    error
  };

  if (stack) {
    response.stack = stack;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 处理中间件
 */
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    code: 404,
    message: `路由 ${req.method} ${req.path} 不存在`,
    error: 'Not Found'
  });
};

/**
 * 异步处理包装器
 * 用于自动捕获异步函数中的错误
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
