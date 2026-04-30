import OpenAI from 'openai';

/**
 * AI 服务 - 使用 DeepSeek API (OpenAI v4 兼容)
 */
class AIService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.deepseek.com',
    });
  }

  /**
   * 生成卦象解读
   */
  async generateInterpretation(hexagram: any, userQuestion?: string): Promise<string> {
    const model = process.env.OPENAI_MODEL || 'deepseek-chat';
    
    const systemPrompt = `你是一位精通梅花易数的占卜大师，拥有深厚的易学功底和丰富的实践经验。请根据卦象信息，用专业、生动、富有洞察力的语言为用户解读卦象含义。

解读要求：
1. 结合卦象的五行属性、卦象组合、动爻位置进行分析
2. 解释本卦和变卦之间的关系和变化
3. 提供积极正面的引导和建议
4. 语言要优雅流畅，富有哲理
5. 可以适当引用易经经典语句

请用简洁有条理的方式进行解读。`;

    const userPrompt = userQuestion 
      ? `用户问题：${userQuestion}\n\n请解读以下卦象：\n${JSON.stringify(hexagram, null, 2)}`
      : `请解读以下卦象：\n${JSON.stringify(hexagram, null, 2)}`;

    try {
      const response = await this.client.chat.completions.create({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 10000,
        timeout: 60000, // 60秒超时
      });

      return response.choices[0]?.message?.content || '解读生成失败';
    } catch (error: any) {
      console.error('AI 解读错误:', error?.message || error);
      throw new Error('AI 解读服务暂时不可用: ' + (error?.message || '未知错误'));
    }
  }

  /**
   * 生成追问回复
   */
  async generateFollowUp(conversation: any[], newQuestion: string): Promise<string> {
    const model = process.env.OPENAI_MODEL || 'deepseek-chat';
    
    const systemPrompt = `你是一位精通梅花易数的占卜大师。用户正在进行占卜对话，请根据之前的对话内容和新的问题，给出专业、贴切的回答。

要求：
1. 结合之前的卦象解读和对话内容
2. 回答要针对性强，言之有物
3. 保持占卜师的专业和谦逊态度
4. 适当引导用户深入思考`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversation.map((msg: any) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      })),
      { role: 'user' as const, content: newQuestion }
    ];

    try {
      const response = await this.client.chat.completions.create({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 10000,
        timeout: 60000, // 60秒超时
      });

      return response.choices[0]?.message?.content || '回复生成失败';
    } catch (error: any) {
      console.error('AI 对话错误:', error?.message || error);
      throw new Error('AI 对话服务暂时不可用: ' + (error?.message || '未知错误'));
    }
  }
}

export const aiService = new AIService();
