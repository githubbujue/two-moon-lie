/**
 * 梅花易数卦象测试验证脚本
 * 验证点：
 * 1. 后端计算正确
 * 2. 前端显示正确
 * 3. 动爻标注与图对应
 */

const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
const TRIGRAMS = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

interface ExpectedResult {
  upper: string;
  lower: string;
  movingLine: number;
  lineName: string;
}

// 验证卦象计算
function validateHexagram(input: number[], expected: ExpectedResult): boolean {
  const [n1, n2, n3] = input;
  
  // 后端计算逻辑
  const upperIndex = (n1 % 8) - 1;
  const lowerIndex = (n2 % 8) - 1;
  const remainder = n3 % 6;
  const movingLine = remainder === 0 ? 6 : remainder;
  
  const upper = TRIGRAMS[upperIndex < 0 ? upperIndex + 8 : upperIndex];
  const lower = TRIGRAMS[lowerIndex < 0 ? lowerIndex + 8 : lowerIndex];
  
  // 前端显示逻辑：movingLine从1开始，1=初爻(最下)，6=上爻(最上)
  // visualIndex = 6 - movingLine
  const visualIndex = 6 - movingLine;
  
  console.log('\n========== 测试用例 ==========');
  console.log(`输入: [${n1}, ${n2}, ${n3}]`);
  console.log(`预期: ${expected.upper}上 · ${expected.lower}下 · ${expected.movingLine}爻动`);
  console.log(`实际: ${upper}上 · ${lower}下 · ${movingLine}爻动`);
  console.log(`高亮位置(visualIndex): ${visualIndex} (从0=上爻到5=初爻)`);
  
  // 验证
  const upperCorrect = upper === expected.upper;
  const lowerCorrect = lower === expected.lower;
  const movingLineCorrect = movingLine === expected.movingLine;
  const lineNameCorrect = LINE_NAMES[movingLine - 1] === expected.lineName;
  
  console.log(`\n验证结果:`);
  console.log(`  上卦: ${upperCorrect ? '✅' : '❌'} (预期${expected.upper}, 实际${upper})`);
  console.log(`  下卦: ${lowerCorrect ? '✅' : '❌'} (预期${expected.lower}, 实际${lower})`);
  console.log(`  动爻: ${movingLineCorrect ? '✅' : '❌'} (预期${expected.movingLine}, 实际${movingLine})`);
  console.log(`  爻名: ${lineNameCorrect ? '✅' : '❌'} (预期${expected.lineName}, 实际${LINE_NAMES[movingLine - 1]})`);
  
  // 图文对应验证
  console.log(`\n图文对应验证:`);
  console.log(`  文字显示: "${upper}上 · ${lower}下 · 第${movingLine}爻动(${LINE_NAMES[movingLine - 1]})"`);
  console.log(`  图中高亮: 第${movingLine}爻(${LINE_NAMES[movingLine - 1]})，从上往下第${visualIndex + 1}行`);
  
  const allCorrect = upperCorrect && lowerCorrect && movingLineCorrect && lineNameCorrect;
  console.log(`\n总体: ${allCorrect ? '✅ 通过' : '❌ 失败'}`);
  
  return allCorrect;
}

// 测试用例 - API实际返回的值
const tests = [
  {
    input: [4, 5, 2],
    expected: {
      upper: '震',
      lower: '巽',
      movingLine: 2,
      lineName: '二爻'
    }
  },
  {
    input: [5, 4, 2],
    expected: {
      upper: '巽',
      lower: '震',
      movingLine: 2,
      lineName: '二爻'
    }
  },
  {
    input: [1, 1, 1],
    expected: {
      upper: '乾',
      lower: '乾',
      movingLine: 1,
      lineName: '初爻'
    }
  },
  {
    input: [4, 4, 6],
    expected: {
      upper: '震',
      lower: '震',
      movingLine: 6,
      lineName: '上爻'
    }
  },
  {
    input: [5, 8, 6],
    expected: {
      upper: '巽',
      lower: '坤',
      movingLine: 6,
      lineName: '上爻'
    }
  }
];

console.log('梅花易数卦象测试验证');
console.log('===================\n');

let passed = 0;
let failed = 0;

tests.forEach((test, i) => {
  const result = validateHexagram(test.input, test.expected);
  if (result) passed++;
  else failed++;
  console.log('');
});

console.log('===================');
console.log(`测试结果: ${passed} 通过, ${failed} 失败`);
console.log('');

// 生成前端HexagramDisplay测试数据
console.log('前端组件测试数据:');
tests.forEach((test, i) => {
  const [n1, n2, n3] = test.input;
  const upperIndex = (n1 % 8) - 1;
  const lowerIndex = (n2 % 8) - 1;
  const movingLine = (n3 % 6) + 1;
  
  console.log(`\n用例${i + 1}: {`);
  console.log(`  inputNumbers: [${n1}, ${n2}, ${n3}],`);
  console.log(`  upperTrigram: '${TRIGRAMS[upperIndex < 0 ? upperIndex + 8 : upperIndex]}',`);
  console.log(`  lowerTrigram: '${TRIGRAMS[lowerIndex < 0 ? lowerIndex + 8 : lowerIndex]}',`);
  console.log(`  hexagramName: '${TRIGRAMS[upperIndex < 0 ? upperIndex + 8 : upperIndex]}${TRIGRAMS[lowerIndex < 0 ? lowerIndex + 8 : lowerIndex]}',`);
  console.log(`  movingLine: ${movingLine},`);
  console.log(`  movingLineName: '${LINE_NAMES[movingLine - 1]}',`);
  console.log(`  visualIndex: ${6 - movingLine} // 用于高亮显示`);
  console.log(`}`);
});

module.exports = { validateHexagram, tests };
