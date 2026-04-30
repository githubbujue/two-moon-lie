import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件 - CORS 配置
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ code: 200, message: '服务运行正常', data: { timestamp: new Date().toISOString() } });
});

// 测试数据库连接
app.get('/api/test-db', async (_req, res) => {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    await prisma.$connect();
    const users = await prisma.user.findMany();
    await prisma.$disconnect();
    res.json({ code: 200, message: '数据库连接成功', data: { userCount: users.length } });
  } catch (error: any) {
    res.json({ code: 500, message: '数据库错误', error: error.message });
  }
});

// 路由
import authRoutes from './routes/auth';
import divinationRoutes from './routes/divination';

app.use('/api/auth', authRoutes);
app.use('/api/divination', divinationRoutes);

// 错误处理中间件
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`🚀 服务已启动: http://localhost:${PORT}`);
  console.log(`📋 健康检查: http://localhost:${PORT}/api/health`);
});

export default app;
