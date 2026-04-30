import { Request, Response, NextFunction } from 'express';

/**
 * 梅花易数输入验证
 */
export const validateMeiHuaInput = (req: Request, res: Response, next: NextFunction): void => {
  const { numbers } = req.body;

  // 检查是否提供了数字数组
  if (!numbers) {
    res.status(400).json({
      code: 400,
      message: '请提供数字数组',
      data: null
    });
    return;
  }

  // 检查是否为数组
  if (!Array.isArray(numbers)) {
    res.status(400).json({
      code: 400,
      message: 'numbers 必须是数组',
      data: null
    });
    return;
  }

  // 检查数组长度
  if (numbers.length !== 3) {
    res.status(400).json({
      code: 400,
      message: '请提供三个数字',
      data: null
    });
    return;
  }

  // 验证每个数字
  for (let i = 0; i < numbers.length; i++) {
    const num = numbers[i];

    // 检查是否为数字
    if (typeof num !== 'number' || isNaN(num)) {
      res.status(400).json({
        code: 400,
        message: `第 ${i + 1} 个数字无效`,
        data: null
      });
      return;
    }

    // 检查是否为整数
    if (!Number.isInteger(num)) {
      res.status(400).json({
        code: 400,
        message: `第 ${i + 1} 个数字必须是整数`,
        data: null
      });
      return;
    }

    // 检查范围（建议 1-99）
    if (num < 1 || num > 99) {
      res.status(400).json({
        code: 400,
        message: `第 ${i + 1} 个数字超出范围（1-99）`,
        data: null
      });
      return;
    }
  }

  next();
};

/**
 * 通用 ID 验证
 */
export const validateId = (req: Request, res: Response, next: NextFunction): void => {
  const id = req.params.id;

  if (!id) {
    res.status(400).json({
      code: 400,
      message: '缺少 ID 参数',
      data: null
    });
    return;
  }

  const numId = parseInt(id, 10);
  if (isNaN(numId) || numId <= 0) {
    res.status(400).json({
      code: 400,
      message: '无效的 ID',
      data: null
    });
    return;
  }

  next();
};

/**
 * 聊天问题验证
 */
export const validateChatQuestion = (req: Request, res: Response, next: NextFunction): void => {
  const { question } = req.body;

  if (!question) {
    res.status(400).json({
      code: 400,
      message: '请提供问题',
      data: null
    });
    return;
  }

  if (typeof question !== 'string') {
    res.status(400).json({
      code: 400,
      message: '问题必须是字符串',
      data: null
    });
    return;
  }

  // 检查问题长度
  if (question.length < 2) {
    res.status(400).json({
      code: 400,
      message: '问题太短',
      data: null
    });
    return;
  }

  if (question.length > 500) {
    res.status(400).json({
      code: 400,
      message: '问题太长（最多 500 字）',
      data: null
    });
    return;
  }

  next();
};
