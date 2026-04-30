import { Trigram, Hexagram } from '../../constants/hexagrams';

/**
 * 五行对应关系
 */
const WU_XING_MAP: Record<string, string> = {
  '乾': '金',
  '兑': '金',
  '离': '火',
  '震': '木',
  '巽': '木',
  '坎': '水',
  '艮': '土',
  '坤': '土'
};

/**
 * 五行相生：木 → 火 → 土 → 金 → 水 → 木
 */
const SHENG: Record<string, string> = {
  '木': '火',
  '火': '土',
  '土': '金',
  '金': '水',
  '水': '木'
};

/**
 * 五行相克：木 → 土 → 水 → 火 → 金 → 木
 */
const KE: Record<string, string> = {
  '木': '土',
  '土': '水',
  '水': '火',
  '火': '金',
  '金': '木'
};

/**
 * 体用分析结果
 */
export interface TiYongAnalysis {
  tiHexagram: Hexagram;      // 体卦（本卦中不动的部分）
  yongHexagram: Hexagram;     // 用卦（动爻所在的卦）
  tiWuXing: string;           // 体卦五行
  yongWuXing: string;          // 用卦五行
  tiIndex: number;            // 体卦位置 (0=下卦, 1=上卦)
  yongIndex: number;          // 用卦位置
  relationship: string;       // 生克关系描述
  analysis: string;            // 详细分析
  suggestion: string;          // 建议
}

/**
 * 梅花易数计算器
 * 
 * 体用分析原理：
 * 1. 动爻所在卦为"用卦"（代表变化、行动）
 * 2. 不动之卦为"体卦"（代表主体、本人）
 * 3. 分析体用之间的五行生克关系
 * 
 * 五行关系：
 * - 相生：木生火、火生土、土生金、金生水、水生木
 * - 相克：木克土、土克水、水克火、火克金、金克木
 * - 比和：同类五行相同
 */
export class MeiHuaCalculator {
  /**
   * 进行体用分析
   * @param hexagram 本卦
   * @param movingLine 动爻位置 (1-6)
   * @returns 体用分析结果
   */
  analyzeTiYong(hexagram: Hexagram, movingLine: number): TiYongAnalysis {
    // 确定体卦和用卦的位置
    // 初爻、二爻、三爻动 → 下卦为用卦，上卦为体卦
    // 四爻、五爻、上爻动 → 上卦为用卦，下卦为体卦
    const yongIndex = movingLine <= 3 ? 0 : 1;  // 0=下卦为用, 1=上卦为用
    const tiIndex = yongIndex === 0 ? 1 : 0;     // 体卦位置与用卦相反

    const tiHexagram = tiIndex === 0 ? hexagram.lowerTrigram : hexagram.upperTrigram;
    const yongHexagram = yongIndex === 0 ? hexagram.lowerTrigram : hexagram.upperTrigram;

    const tiWuXing = WU_XING_MAP[tiHexagram.name] || '土';
    const yongWuXing = WU_XING_MAP[yongHexagram.name] || '土';

    // 分析生克关系
    const { relationship, analysis } = this.analyzeRelationship(tiWuXing, yongWuXing, tiHexagram.name, yongHexagram.name);

    // 生成建议
    const suggestion = this.generateSuggestion(relationship, tiWuXing, yongWuXing, tiHexagram.name, yongHexagram.name, movingLine);

    return {
      tiHexagram: {
        name: tiHexagram.name,
        fullName: tiHexagram.name,
        lines: tiHexagram.lines,
        description: `${tiHexagram.name}卦为体`,
        upperTrigram: tiHexagram,
        lowerTrigram: tiHexagram
      },
      yongHexagram: {
        name: yongHexagram.name,
        fullName: yongHexagram.name,
        lines: yongHexagram.lines,
        description: `${yongHexagram.name}卦为用`,
        upperTragram: yongHexagram,
        lowerTrigram: yongHexagram
      },
      tiWuXing,
      yongWuXing,
      tiIndex,
      yongIndex,
      relationship,
      analysis,
      suggestion
    };
  }

  /**
   * 分析五行生克关系
   */
  private analyzeRelationship(tiWuXing: string, yongWuXing: string, tiName: string, yongName: string): { relationship: string; analysis: string } {
    // 比和（同五行）
    if (tiWuXing === yongWuXing) {
      return {
        relationship: '比和',
        analysis: `${tiName}（${tiWuXing}）与${yongName}（${yongWuXing}）五行相同，呈现比和之象。` +
                  `体用相助，运势平稳，内外协调，做事可得助力。`
      };
    }

    // 用生体（木生火、火生土等）
    if (SHENG[yongWuXing] === tiWuXing) {
      return {
        relationship: '用生体',
        analysis: `${yongName}（${yongWuXing}）生${tiName}（${tiWuXing}），形成用生体之局。` +
                  `外部环境对主体有利，常有意外之喜或他人相助，利于发展。`
      };
    }

    // 体生用
    if (SHENG[tiWuXing] === yongWuXing) {
      return {
        relationship: '体生用',
        analysis: `${tiName}（${tiWuXing}）生${yongName}（${yongWuXing}），形成体生用之局。` +
                  `主体付出较多，能量向外消耗，需防耗损之象。`
      };
    }

    // 用克体
    if (KE[yongWuXing] === tiWuXing) {
      return {
        relationship: '用克体',
        analysis: `${yongName}（${yongWuXing}）克${tiName}（${tiWuXing}），形成用克体之局。` +
                  `外部压力较大，处境困难，需谨慎应对，防有灾祸。`
      };
    }

    // 体克用
    if (KE[tiWuXing] === yongWuXing) {
      return {
        relationship: '体克用',
        analysis: `${tiName}（${tiWuXing}）克${yongName}（${yongWuXing}），形成体克用之局。` +
                  `主体能够驾驭变化，困难可解，但需付出努力。`
      };
    }

    return {
      relationship: '无特殊关系',
      analysis: `${tiName}与${yongName}之间无明显的生克关系。`
    };
  }

  /**
   * 生成建议
   */
  private generateSuggestion(
    relationship: string,
    tiWuXing: string,
    yongWuXing: string,
    tiName: string,
    yongName: string,
    movingLine: number
  ): string {
    const lineName = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'][movingLine - 1];

    switch (relationship) {
      case '比和':
        return `体用比和，诸事顺遂。此时宜稳中求进，坚守本分，不宜冒进。可借助同气相求之力，在稳定中寻求发展。`;

      case '用生体':
        return `用生体，大吉之象！${yongName}生助${tiName}，有如天赐良机。此刻运势极佳，利于求财、求职、创业，贵人相助之兆。宜把握时机，积极行动。`;

      case '体生用':
        return `体生用，有付出之象。${tiName}生助${yongName}，自身能量有所消耗。此刻宜开源节流，谨慎投资，防破财之患。宜养精蓄锐，等待时机。`;

      case '用克体':
        return `用克体，需谨慎处之！${yongName}克制${tiName}，处境较为被动。此刻宜静不宜动，防小人是非，规避风险。遇事多请教长辈，稳扎稳打。`;

      case '体克用':
        return `体克用，困境可解。${tiName}克制${yongName}，虽有阻碍终能克服。此刻宜主动出击，化被动为主动，但需防过于刚强而招损。`;

      default:
        return `${lineName}动，${tiName}与${yongName}相互作用。宜顺势而为，观察形势变化后再做决定。`;
    }
  }

  /**
   * 获取动爻位置名称
   */
  getMovingLineName(line: number): string {
    const names = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
    return names[line - 1] || '未知爻位';
  }
}

export const calculator = new MeiHuaCalculator();
