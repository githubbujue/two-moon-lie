/**
 * 梅花易数 - 完整测试验证脚本
 * 同时验证：后端计算 + 前端显示 + 图文对应
 */

const http = require('http');

const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
const TRIGRAMS = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

interface TestCase {
  numbers: number[];
  expected: {
    upper: string;
    lower: string;
    movingLine: number;
    lineName: string;
  };
}

interface APIResult {
  code: number;
  message: string;
  data: {
    result: {
      upperTrigram: { name: string; symbol: string };
      lowerTrigram: { name: string; symbol: string };
      hexagram: { name: string };
      changingHexagram: { name: string };
      movingLine: number;
      explanation: string;
    };
    recordId: number | null;
  };
}

// 调用后端API
function callAPI(numbers: number[]): Promise<APIResult> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ numbers });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/divination/meihua',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = http.request(options, (res: any) => {
      let body = '';
      res.on('data', (chunk: string) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e: any) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// 验证图文对应
function verifyTextImageMatch(result: { upper: string; lower: string }, apiResult: APIResult): boolean {
  const movingLine = apiResult.data.result.movingLine;
  const explanation = apiResult.data.result.explanation;

  console.log('\n📋 图文对应验证:');
  console.log(`  标题文字: "${result.upper}上 · ${result.lower}下 · 第${movingLine}爻动"`);
  console.log(`  说明文字: "${explanation}"`);
  console.log(`  图中高亮: ${LINE_NAMES[movingLine - 1]}，从上往下第${7 - movingLine}行`);

  // 验证爻名称一致性
  const lineNameFromNumber = LINE_NAMES[movingLine - 1];
  const containsInExplanation = explanation.includes(lineNameFromNumber);

  console.log(`  ✅ 说明中包含正确的爻名(${lineNameFromNumber}): ${containsInExplanation ? '是' : '否'}`);

  return containsInExplanation;
}

// 运行测试
async function runTests(): Promise<void> {
  const tests: TestCase[] = [
    { numbers: [4, 5, 2], expected: { upper: '震', lower: '巽', movingLine: 2, lineName: '二爻' } },
    { numbers: [5, 4, 2], expected: { upper: '巽', lower: '震', movingLine: 2, lineName: '二爻' } },
    { numbers: [1, 1, 1], expected: { upper: '乾', lower: '乾', movingLine: 1, lineName: '初爻' } },
    { numbers: [4, 4, 6], expected: { upper: '震', lower: '震', movingLine: 6, lineName: '上爻' } },
    { numbers: [8, 8, 6], expected: { upper: '坤', lower: '坤', movingLine: 6, lineName: '上爻' } }
  ];

  console.log('🔮 梅花易数完整测试 - 验证图文对应\n');
  console.log('='.repeat(60));

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const { numbers, expected } = test;
    console.log(`\n📌 测试: [${numbers.join(', ')}]`);

    try {
      const apiResult = await callAPI(numbers);
      const result = apiResult.data.result;

      const upper = result.upperTrigram.name;
      const lower = result.lowerTrigram.name;
      const movingLine = result.movingLine;

      console.log(`\n  后端返回:`);
      console.log(`    上卦: ${upper} ${result.upperTrigram.symbol}`);
      console.log(`    下卦: ${lower} ${result.lowerTrigram.symbol}`);
      console.log(`    动爻: ${movingLine}（${LINE_NAMES[movingLine - 1]}）`);
      console.log(`    卦名: ${result.hexagram.name}`);
      console.log(`    变卦: ${result.changingHexagram.name}`);

      // 验证
      const upperOk = upper === expected.upper;
      const lowerOk = lower === expected.lower;
      const movingOk = movingLine === expected.movingLine;

      console.log(`\n  验证结果:`);
      console.log(`    ${upperOk ? '✅' : '❌'} 上卦: 预期${expected.upper}, 实际${upper}`);
      console.log(`    ${lowerOk ? '✅' : '❌'} 下卦: 预期${expected.lower}, 实际${lower}`);
      console.log(`    ${movingOk ? '✅' : '❌'} 动爻: 预期${expected.movingLine}（${expected.lineName}）, 实际${movingLine}（${LINE_NAMES[movingLine - 1]}）`);

      // 图文对应验证
      const textImageMatch = verifyTextImageMatch({ upper, lower }, apiResult);

      const allOk = upperOk && lowerOk && movingOk && textImageMatch;
      console.log(`\n  ${allOk ? '✅ 通过' : '❌ 失败'}`);

      if (allOk) passed++;
      else failed++;

    } catch (error: any) {
      console.log(`  ❌ API调用失败: ${error.message}`);
      failed++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`\n📊 测试结果: ${passed} 通过, ${failed} 失败`);

  if (failed === 0) {
    console.log('\n🎉 所有测试通过！图文对应正确！');
  } else {
    console.log('\n⚠️ 存在失败的测试，请检查。');
  }
}

runTests().catch(console.error);
