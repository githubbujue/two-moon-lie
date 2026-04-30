import { Request } from 'express';

// 扩展 Express Request 类型，添加用户信息
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    username: string;
  };
}
