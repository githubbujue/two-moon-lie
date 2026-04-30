/**
 * 八卦定义
 * 使用先天数：乾1、兑2、离3、震4、巽5、坎6、艮7、坤8
 * 
 * 三爻顺序：从上到下 [上爻, 二爻, 初爻]
 * 二进制计算：parseInt([上爻,二爻,初爻].join(''), 2) = 索引
 * 例如：乾 ['0','0','0'] -> "000" -> 0 -> TRIGRAMS[0] = 乾
 */
export interface Trigram {
  name: string;           // 卦名
  symbol: string;         // 符号 (☰☱☲☳☴☵☶☷)
  lines: string[];        // 三爻 (从上到下 [上爻, 二爻, 初爻]，"1"阳"0"阴")
  wuXing: string;         // 五行
  direction: string;      // 方位
  nature: string;         // 性情
  description: string;   // 描述
}

// 八卦数据（按先天数排列）
// 索引0=乾1, 索引1=兑2, ..., 索引7=坤8
export const TRIGRAMS: Trigram[] = [
  {
    name: '乾',
    symbol: '☰',
    lines: ['0', '0', '0'],  // "000" -> 0 -> 索引0 -> 乾
    wuXing: '金',
    direction: '西北',
    nature: '刚健',
    description: '天，象征创造力和领导力'
  },
  {
    name: '兑',
    symbol: '☱',
    lines: ['0', '0', '1'],  // "001" -> 1 -> 索引1 -> 兑
    wuXing: '金',
    direction: '西',
    nature: '喜悦',
    description: '泽，象征交流和愉悦'
  },
  {
    name: '离',
    symbol: '☲',
    lines: ['0', '1', '0'],  // "010" -> 2 -> 索引2 -> 离
    wuXing: '火',
    direction: '南',
    nature: '光明',
    description: '火，象征智慧和文明'
  },
  {
    name: '震',
    symbol: '☳',
    lines: ['0', '1', '1'],  // "011" -> 3 -> 索引3 -> 震
    wuXing: '木',
    direction: '东',
    nature: '震动',
    description: '雷，象征行动和活力'
  },
  {
    name: '巽',
    symbol: '☴',
    lines: ['1', '0', '0'],  // "100" -> 4 -> 索引4 -> 巽
    wuXing: '木',
    direction: '东南',
    nature: '进入',
    description: '风，象征渗透和谦逊'
  },
  {
    name: '坎',
    symbol: '☵',
    lines: ['1', '0', '1'],  // "101" -> 5 -> 索引5 -> 坎
    wuXing: '水',
    direction: '北',
    nature: '危险',
    description: '水，象征智慧和危险'
  },
  {
    name: '艮',
    symbol: '☶',
    lines: ['1', '1', '0'],  // "110" -> 6 -> 索引6 -> 艮
    wuXing: '土',
    direction: '东北',
    nature: '停止',
    description: '山，象征稳定和阻碍'
  },
  {
    name: '坤',
    symbol: '☷',
    lines: ['1', '1', '1'],  // "111" -> 7 -> 索引7 -> 坤
    wuXing: '土',
    direction: '西南',
    nature: '柔顺',
    description: '地，象征包容和顺从'
  }
];

/**
 * 卦象（六十四卦）
 */
export interface Hexagram {
  name: string;           // 卦名
  fullName: string;       // 完整名称
  lines: string[];        // 六爻 (从上到下)
  upperTrigram: Trigram;  // 上卦
  lowerTrigram: Trigram;  // 下卦
  description: string;    // 描述
  meaning: string;        // 卦辞含义
  fiveElements: {
    upper: string;
    lower: string;
    hexagram: string;
  };
}

// 爻的名称
export const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

// 动爻对应的解释
export const MOVING_LINE_MEANINGS: Record<number, string> = {
  1: '初爻发动：事物开始发生变化',
  2: '二爻发动：内部环境开始转变',
  3: '三爻发动：行动阶段的关键转折',
  4: '四爻发动：上层建筑开始调整',
  5: '五爻发动：核心领导发挥作用',
  6: '上爻发动：最终结果即将呈现'
};
