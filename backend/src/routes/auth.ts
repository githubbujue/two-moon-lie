import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { hashPassword, comparePassword } from '../utils/password';

const router = Router();

// 获取 Prisma Client 的辅助函数
const getPrisma = () => {
  const { PrismaClient } = require('@prisma/client');
  return new PrismaClient();
};

// 注册
router.post('/register', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const { username, password, email } = req.body;

    // 验证必填字段
    if (!username || !password) {
      res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空',
        data: null
      });
      return;
    }

    // 检查用户名是否已存在
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          ...(email ? [{ email }] : [])
        ]
      }
    });

    if (existingUser) {
      res.status(400).json({
        code: 400,
        message: existingUser.username === username ? '用户名已存在' : '邮箱已被使用',
        data: null
      });
      return;
    }

    // 加密密码
    const hashedPassword = await hashPassword(password);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        username,
        passwordHash: hashedPassword,
        email: email || null
      },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true
      }
    });

    // 生成 JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      code: 201,
      message: '注册成功',
      data: {
        user,
        token
      }
    });
  } catch (error: any) {
    console.error('注册错误:', error);
    res.status(500).json({
      code: 500,
      message: '注册失败: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

// 登录
router.post('/login', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const { username, password } = req.body;

    // 验证必填字段
    if (!username || !password) {
      res.status(400).json({
        code: 400,
        message: '用户名和密码不能为空',
        data: null
      });
      return;
    }

    // 查找用户（支持用户名或邮箱登录）
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email: username }
        ]
      }
    });

    if (!user) {
      res.status(401).json({
        code: 401,
        message: '用户名或密码错误',
        data: null
      });
      return;
    }

    // 验证密码
    const isValid = await comparePassword(password, user.passwordHash);

    if (!isValid) {
      res.status(401).json({
        code: 401,
        message: '用户名或密码错误',
        data: null
      });
      return;
    }

    // 生成 JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt
        },
        token
      }
    });
  } catch (error: any) {
    console.error('登录错误:', error);
    res.status(500).json({
      code: 500,
      message: '登录失败: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

// 获取当前用户信息
router.get('/me', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '未登录',
        data: null
      });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true
      }
    });

    if (!user) {
      res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
      return;
    }

    res.json({
      code: 200,
      message: '获取成功',
      data: { user }
    });
  } catch (error: any) {
    res.status(401).json({
      code: 401,
      message: '令牌无效: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

export default router;
