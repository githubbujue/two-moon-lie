import { Router, Request, Response } from 'express';
import { StrategyFactory } from '../strategies/StrategyFactory';
import { MeiHuaStrategy } from '../strategies/meihua/MeiHuaStrategy';

const router = Router();

// 获取 Prisma Client 的辅助函数
const getPrisma = () => {
  const { PrismaClient } = require('@prisma/client');
  return new PrismaClient();
};

/**
 * 获取支持的占卜方法列表
 */
router.get('/methods', (_req: Request, res: Response) => {
  const methods = [
    {
      id: 'meihua',
      name: '梅花易数',
      description: '基于三个随机数字的传统占卜方法',
      inputType: 'numbers',
      inputCount: 3,
      icon: '🍃'
    }
  ];

  res.json({
    code: 200,
    message: '获取成功',
    data: { methods }
  });
});

/**
 * 梅花易数起卦
 */
router.post('/meihua', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    // 获取用户认证
    const authHeader = req.headers.authorization;
    let userId: number | null = null;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };
        userId = decoded.userId;
      } catch (e) {
        // 未登录，继续但不保存
      }
    }

    const { numbers, question } = req.body;

    // 验证输入
    if (!numbers || !Array.isArray(numbers) || numbers.length !== 3) {
      res.status(400).json({
        code: 400,
        message: '请提供三个数字',
        data: null
      });
      return;
    }

    // 执行梅花易数起卦
    const strategy = new MeiHuaStrategy();
    const result = strategy.divine(numbers);

    // 保存到数据库
    let record = null;
    if (userId) {
      record = await prisma.divinationRecord.create({
        data: {
          userId,
          method: 'meihua',
          inputData: { numbers },
          resultData: {
            hexagram: result.hexagram.name,
            fullName: result.hexagram.fullName,
            lines: result.hexagram.lines,
            upperTrigram: {
              name: result.upperTrigram.name,
              symbol: result.upperTrigram.symbol,
              lines: result.upperTrigram.lines,
              wuXing: result.upperTrigram.wuXing,
              direction: result.upperTrigram.direction
            },
            lowerTrigram: {
              name: result.lowerTrigram.name,
              symbol: result.lowerTrigram.symbol,
              lines: result.lowerTrigram.lines,
              wuXing: result.lowerTrigram.wuXing,
              direction: result.lowerTrigram.direction
            },
            movingLine: result.movingLine,
            changingHexagram: result.changingHexagram.name,
            changingLines: result.changingHexagram.lines,
            meaning: result.hexagram.meaning,
            explanation: result.explanation,
            inputNumbers: result.inputNumbers
          },
          interpretation: null,
          conversations: [],
          question: question || null
        }
      });
    }

    res.json({
      code: 200,
      message: '起卦成功',
      data: {
        result,
        recordId: record?.id || null
      }
    });
  } catch (error: any) {
    console.error('起卦错误:', error);
    res.status(500).json({
      code: 500,
      message: '起卦失败: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

/**
 * 获取占卜记录
 */
router.get('/records', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '请先登录',
        data: null
      });
      return;
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };

    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;

    const records = await prisma.divinationRecord.findMany({
      where: { userId: decoded.userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize
    });

    const total = await prisma.divinationRecord.count({
      where: { userId: decoded.userId }
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        records,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (error: any) {
    console.error('获取记录错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取失败',
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

/**
 * 获取单条占卜记录
 */
router.get('/records/:id', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '请先登录',
        data: null
      });
      return;
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };

    const record = await prisma.divinationRecord.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: decoded.userId
      }
    });

    if (!record) {
      res.status(404).json({
        code: 404,
        message: '记录不存在',
        data: null
      });
      return;
    }

    res.json({
      code: 200,
      message: '获取成功',
      data: { record }
    });
  } catch (error: any) {
    res.status(500).json({
      code: 500,
      message: '获取失败',
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

/**
 * 生成 AI 解读
 */
router.post('/:id/interpret', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '请先登录',
        data: null
      });
      return;
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };

    const record = await prisma.divinationRecord.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: decoded.userId
      }
    });

    if (!record) {
      res.status(404).json({
        code: 404,
        message: '记录不存在',
        data: null
      });
      return;
    }

    // 调用 AI 服务生成解读（传入用户所求之事）
    const aiService = require('../services/aiService').aiService;
    const interpretation = await aiService.generateInterpretation(record.resultData, record.question);

    // 更新记录
    await prisma.divinationRecord.update({
      where: { id: record.id },
      data: { interpretation }
    });

    res.json({
      code: 200,
      message: '解读生成成功',
      data: { interpretation }
    });
  } catch (error: any) {
    console.error('AI 解读错误:', error);
    res.status(500).json({
      code: 500,
      message: '解读生成失败: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

/**
 * 追问对话
 */
router.post('/:id/chat', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '请先登录',
        data: null
      });
      return;
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };

    const record = await prisma.divinationRecord.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: decoded.userId
      }
    });

    if (!record) {
      res.status(404).json({
        code: 404,
        message: '记录不存在',
        data: null
      });
      return;
    }

    const { question } = req.body;
    if (!question || typeof question !== 'string') {
      res.status(400).json({
        code: 400,
        message: '请提供问题',
        data: null
      });
      return;
    }

    // 获取对话历史
    const conversations = record.conversations as Array<{ role: string; content: string }> || [];
    
    // 构建上下文：包含卦象信息和解读
    const hexagramContext = `【当前卦象】
卦名：${record.resultData.hexagram}
全名：${record.resultData.fullName}
上卦：${record.resultData.upperTrigram.name}（${record.resultData.upperTrigram.symbol}）
下卦：${record.resultData.lowerTrigram.name}（${record.resultData.lowerTrigram.symbol}）
动爻：${record.resultData.movingLine}
变卦：${record.resultData.changingHexagram}

【卦象解读】
${record.interpretation || '暂无解读'}`;

    // 将上下文和历史对话合并传给 AI
    const fullContext = conversations.length > 0 
      ? `当前对话历史：\n${conversations.map((c: any) => `${c.role === 'user' ? '用户' : '大师'}：${c.content}`).join('\n')}\n\n`
      : '';
    
    const combinedQuestion = `${hexagramContext}\n\n${fullContext}用户新问题：${question}`;

    // 添加用户问题
    conversations.push({ role: 'user', content: question });

    // 调用 AI 服务
    const aiService = require('../services/aiService').aiService;
    const answer = await aiService.generateFollowUp(conversations.slice(0, -1), combinedQuestion);

    // 添加 AI 回复
    conversations.push({ role: 'assistant', content: answer });

    // 更新记录
    await prisma.divinationRecord.update({
      where: { id: record.id },
      data: { conversations }
    });

    res.json({
      code: 200,
      message: '对话成功',
      data: { answer, conversations }
    });
  } catch (error: any) {
    console.error('AI 对话错误:', error);
    res.status(500).json({
      code: 500,
      message: '对话失败: ' + error.message,
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

/**
 * 删除占卜记录
 */
router.delete('/:id', async (req: Request, res: Response) => {
  const prisma = getPrisma();
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        code: 401,
        message: '请先登录',
        data: null
      });
      return;
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(authHeader.substring(7), process.env.JWT_SECRET!) as { userId: number };

    const record = await prisma.divinationRecord.findFirst({
      where: {
        id: parseInt(req.params.id),
        userId: decoded.userId
      }
    });

    if (!record) {
      res.status(404).json({
        code: 404,
        message: '记录不存在',
        data: null
      });
      return;
    }

    await prisma.divinationRecord.delete({
      where: { id: record.id }
    });

    res.json({
      code: 200,
      message: '删除成功',
      data: null
    });
  } catch (error: any) {
    console.error('删除记录错误:', error);
    res.status(500).json({
      code: 500,
      message: '删除失败',
      data: null
    });
  } finally {
    await prisma.$disconnect();
  }
});

export default router;
