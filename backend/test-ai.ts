import 'dotenv/config';
import { aiService } from './src/services/aiService';

// 测试卦象数据
const testHexagram = {
  hexagram: '乾震',
  fullName: '天雷无妄',
  meaning: '天雷滚动，无妄之象',
  movingLine: 5,
  changingHexagram: '乾乾',
  upperTrigram: { name: '乾', wuXing: '金' },
  lowerTrigram: { name: '震', wuXing: '木' },
  inputNumbers: [12, 37, 58]
};

async function testAI() {
  console.log('🧪 开始测试 AI 解读服务...\n');
  console.log('配置信息:');
  console.log('  API Key:', process.env.OPENAI_API_KEY?.substring(0, 10) + '...');
  console.log('  Base URL:', process.env.OPENAI_BASE_URL);
  console.log('  Model:', process.env.OPENAI_MODEL);
  console.log('\n测试卦象:', testHexagram);
  console.log('\n--- 调用 AI ---\n');

  try {
    const result = await aiService.generateInterpretation(testHexagram);
    console.log('✅ AI 解读成功!');
    console.log('\n=== 解读内容 ===');
    console.log(result);
  } catch (error: any) {
    console.error('❌ AI 解读失败!');
    console.error('错误:', error.message);
  }
}

testAI();
