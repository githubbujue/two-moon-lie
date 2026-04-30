import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types';

// JWT 认证中间件
export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    // 获取请求头中的 token
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        code: 401,
        message: '未提供认证令牌',
        data: null
      });
      return;
    }

    // 检查 Bearer 格式
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '令牌格式无效，应为 Bearer {token}',
        data: null
      });
      return;
    }

    const token = authHeader.substring(7); // 去掉 "Bearer " 前缀

    // 验证 token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: number;
      username: string;
    };

    // 将用户信息挂载到请求对象上
    req.user = {
      userId: decoded.userId,
      username: decoded.username
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        code: 401,
        message: '令牌已过期',
        data: null
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        code: 401,
        message: '无效的令牌',
        data: null
      });
      return;
    }

    res.status(500).json({
      code: 500,
      message: '认证失败',
      data: null
    });
  }
};
