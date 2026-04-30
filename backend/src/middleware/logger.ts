import { Request, Response, NextFunction } from 'express';

/**
 * 请求日志格式
 */
interface RequestLog {
  timestamp: string;
  method: string;
  path: string;
  statusCode?: number;
  duration?: number;
  ip?: string;
  userAgent?: string;
  userId?: number;
}

/**
 * 请求开始时间键
 */
const REQUEST_START_TIME = 'requestStartTime';

/**
 * 颜色代码（控制台输出）
 */
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

/**
 * 获取状态码颜色
 */
const getStatusColor = (statusCode: number): string => {
  if (statusCode >= 500) return colors.red;
  if (statusCode >= 400) return colors.yellow;
  if (statusCode >= 300) return colors.cyan;
  if (statusCode >= 200) return colors.green;
  return colors.white;
};

/**
 * 格式化持续时间
 */
const formatDuration = (ms: number): string => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * 打印请求日志
 */
const printRequestLog = (log: RequestLog): void => {
  const { timestamp, method, path, statusCode, duration, ip, userId } = log;

  // 时间戳
  const timeStr = `${colors.dim}${timestamp}${colors.reset}`;

  // 方法
  const methodColors: Record<string, string> = {
    GET: colors.cyan,
    POST: colors.green,
    PUT: colors.yellow,
    PATCH: colors.magenta,
    DELETE: colors.red
  };
  const methodStr = `${methodColors[method] || colors.white}${method.padEnd(7)}${colors.reset}`;

  // 路径
  const pathStr = `${colors.white}${path}${colors.reset}`;

  // 状态码和持续时间
  let extraStr = '';
  if (statusCode) {
    const color = getStatusColor(statusCode);
    extraStr = ` ${color}${statusCode}${colors.reset}`;
  }
  if (duration !== undefined) {
    extraStr += ` ${colors.dim}${formatDuration(duration)}${colors.reset}`;
  }

  // 用户信息
  let userStr = '';
  if (userId) {
    userStr = ` ${colors.blue}[User: ${userId}]${colors.reset}`;
  }

  console.log(`${timeStr} ${methodStr} ${pathStr}${extraStr}${userStr}`);
};

/**
 * 请求日志中间件
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  // 记录请求开始时间
  (req as any)[REQUEST_START_TIME] = Date.now();

  // 提取请求信息
  const log: Partial<RequestLog> = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    ip: req.ip || req.socket.remoteAddress,
    userAgent: req.get('user-agent')
  };

  // 尝试获取用户ID（如果已认证）
  const user = (req as any).user;
  if (user) {
    log.userId = user.id;
  }

  // 打印开始日志
  printRequestLog(log as RequestLog);

  // 监听响应完成
  res.on('finish', () => {
    const startTime = (req as any)[REQUEST_START_TIME];
    const duration = startTime ? Date.now() - startTime : 0;

    const completedLog: RequestLog = {
      ...log,
      statusCode: res.statusCode,
      duration
    } as RequestLog;

    // 仅记录非静态资源的请求
    if (!req.path.startsWith('/public')) {
      printRequestLog(completedLog);
    }
  });

  next();
};

/**
 * 开发环境专用日志中间件（更详细）
 */
export const devLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  console.log(`\n${colors.bright}${colors.blue}─── ${req.method} ${req.path} ───${colors.reset}`);
  console.log(`${colors.dim}Query:${colors.reset}`, req.query);
  console.log(`${colors.dim}Body:${colors.reset}`, req.body);
  console.log(`${colors.dim}Headers:${colors.reset}`, req.headers);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const color = getStatusCodeColor(res.statusCode);
    console.log(`${colors.dim}Response:${colors.reset} ${color}${res.statusCode}${colors.reset} ${formatDurationMS(duration)}`);
    console.log(`${colors.bright}${colors.blue}─────────────────────────────────────${colors.reset}\n`);
  });

  next();
};

/**
 * 获取状态码颜色（生产用）
 */
function getStatusCodeColor(statusCode: number): string {
  if (statusCode >= 500) return colors.red;
  if (statusCode >= 400) return colors.yellow;
  if (statusCode >= 200) return colors.green;
  return colors.white;
}

/**
 * 格式化毫秒
 */
function formatDurationMS(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * 按日期分割的日志文件写入（生产环境使用）
 * 可以在此处扩展文件写入功能
 */
export const fileLogger = {
  info: (message: string, meta?: any) => {
    const log = {
      level: 'info',
      timestamp: new Date().toISOString(),
      message,
      ...meta
    };
    // TODO: 写入文件
    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify(log));
    }
  },
  error: (message: string, meta?: any) => {
    const log = {
      level: 'error',
      timestamp: new Date().toISOString(),
      message,
      ...meta
    };
    // TODO: 写入文件
    console.error(JSON.stringify(log));
  },
  warn: (message: string, meta?: any) => {
    const log = {
      level: 'warn',
      timestamp: new Date().toISOString(),
      message,
      ...meta
    };
    // TODO: 写入文件
    console.warn(JSON.stringify(log));
  }
};

export default {
  requestLogger,
  devLogger,
  fileLogger
};
