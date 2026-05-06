import { IDivinationStrategy } from '../IDivinationStrategy';
import { Hexagram, Trigram, TRIGRAMS, LINE_NAMES, MOVING_LINE_MEANINGS } from '../../constants/hexagrams';

/**
 * 梅花易数起卦结果
 */
export interface MeiHuaResult {
  upperTrigram: Trigram;      // 上卦
  lowerTrigram: Trigram;      // 下卦
  hexagram: Hexagram;         // 本卦
  changingHexagram: Hexagram; // 变卦
  movingLine: number;         // 动爻 (1-6)
  inputNumbers: number[];     // 输入数字
  explanation: string;       // 简要说明
}

/**
 * 梅花易数策略
 * 
 * 算法原理：
 * 1. 第一个数 → 上卦（先天数除8取余，余数为0则取8）
 * 2. 第二个数 → 下卦（先天数除8取余，余数为0则取8）
 * 3. 第三个数 → 动爻（先天数除6取余，余数为0则取6）
 * 
 * 先天数对应：乾1、兑2、离3、震4、巽5、坎6、艮7、坤8
 */
export class MeiHuaStrategy implements IDivinationStrategy {
  /**
   * 执行梅花易数起卦
   * @param input 三个随机数字
   * @returns 起卦结果
   */
  divine(input: number[]): MeiHuaResult {
    // 验证输入
    if (!input || input.length !== 3) {
      throw new Error('梅花易数需要三个数字');
    }

    const [num1, num2, num3] = input.map(n => Math.abs(Math.floor(n)));

    // 计算上卦 (除8取余，余数为0则取8，对应先天数8即坤卦)
    const upperIndex = (num1 % 8) || 8;
    const upperTrigram = TRIGRAMS[upperIndex - 1];

    // 计算下卦 (除8取余，余数为0则取8)
    const lowerIndex = (num2 % 8) || 8;
    const lowerTrigram = TRIGRAMS[lowerIndex - 1];

    // 计算动爻 (除6取余，余数为0则取6)
    const movingLine = (num3 % 6) || 6;

    // 组合本卦
    const hexagram = this.composeHexagram(upperTrigram, lowerTrigram);

    // 计算变卦（动爻变化）
    const changingHexagram = this.getChangingHexagram(hexagram, movingLine);

    // 生成简要说明
    const explanation = this.generateExplanation(
      upperTrigram,
      lowerTrigram,
      movingLine,
      num1,
      num2,
      num3
    );

    return {
      upperTrigram,
      lowerTrigram,
      hexagram,
      changingHexagram,
      movingLine,
      inputNumbers: [num1, num2, num3],
      explanation
    };
  }

  /**
   * 六十四卦正式名称映射（上卦+下卦）
   */
  private getHexagramFullName(upper: Trigram, lower: Trigram): string {
    const key = `${upper.name}${lower.name}`;
    const fullNames: Record<string, string> = {
      // 乾宫八卦
      '乾乾': '乾为天', '乾兑': '天泽履', '乾离': '火天大有', '乾震': '雷天大壮',
      '乾巽': '风天小畜', '乾坎': '水天需', '乾艮': '山天大畜',
      // 兑宫八卦
      '兑乾': '泽天夬', '兑兑': '兑为泽', '兑离': '泽火革', '兑震': '泽雷随',
      '兑巽': '泽风大过', '兑坎': '泽水困', '兑艮': '山泽损',
      // 离宫八卦
      '离乾': '天火同人', '离兑': '火泽睽', '离离': '离为火', '离震': '雷火丰',
      '离巽': '风火家人', '离坎': '水火既济', '离艮': '山火贲',
      // 震宫八卦
      '震乾': '天雷无妄', '震兑': '泽雷随', '震离': '火雷噬嗑', '震震': '震为雷',
      '震巽': '雷风恒', '震坎': '水雷屯', '震艮': '山雷颐',
      // 巽宫八卦
      '巽乾': '天风姤', '巽兑': '泽风大过', '巽离': '火风鼎', '巽震': '风雷益',
      '巽巽': '巽为风', '巽坎': '水风井', '巽艮': '山风蛊',
      // 坎宫八卦
      '坎乾': '天水讼', '坎兑': '泽水困', '坎离': '火水未济', '坎震': '雷水解',
      '坎巽': '风水涣', '坎坎': '坎为水', '坎艮': '山水蒙',
      // 艮宫八卦
      '艮乾': '天山遁', '艮兑': '泽山咸', '艮离': '山火贲', '艮震': '山雷颐',
      '艮巽': '风山渐', '艮坎': '山水蒙', '艮艮': '艮为山',
      // 坤宫八卦
      '坤乾': '地天泰', '坤兑': '泽地萃', '坤离': '火地晋', '坤震': '雷地豫',
      '坤巽': '风地观', '坤坎': '水地比', '坤艮': '山地剥', '坤坤': '坤为地'
    };
    return fullNames[key] || key;
  }

  /**
   * 组合卦象
   */
  private composeHexagram(upper: Trigram, lower: Trigram): Hexagram {
    // 组合上、下卦的三爻（下卦在下，上卦在上）
    const lines = [...lower.lines, ...upper.lines];
    const name = `${upper.name}${lower.name}`;
    const fullName = this.getHexagramFullName(upper, lower);
    
    return {
      name,
      fullName,
      lines,
      upperTrigram: upper,
      lowerTrigram: lower,
      description: `${upper.name}上${lower.name}下`,
      meaning: this.getHexagramMeaning(name),
      fiveElements: this.getFiveElements(upper, lower)
    };
  }

  /**
   * 获取变卦（动爻变化后的卦）
   */
  private getChangingHexagram(hexagram: Hexagram, movingLine: number): Hexagram {
    // 复制原卦的爻（lines顺序：[初爻,二爻,三爻,四爻,五爻,上爻]）
    const newLines = [...hexagram.lines];
    // 动爻取反（阳变阴，阴变阳）
    newLines[movingLine - 1] = newLines[movingLine - 1] === '1' ? '0' : '1';

    // 根据新爻重新计算上、下卦
    // linesToIndex 期望顺序：[上爻, 二爻, 初爻]
    // 六爻从下往上：[初爻(index 0), 二爻(index 1), 三爻(index 2), 四爻(index 3), 五爻(index 4), 上爻(index 5)]
    const upperLines = [newLines[5], newLines[4], newLines[3]];  // [上爻, 五爻, 四爻] -> 反转为 [上爻, 二爻, 初爻]
    const lowerLines = [newLines[2], newLines[1], newLines[0]];   // [三爻, 二爻, 初爻] -> 反转为 [上爻, 二爻, 初爻]
    
    // 需要反转，因为 linesToIndex 期望 [上爻, 二爻, 初爻]
    const upperIndex = this.linesToIndex(upperLines.reverse());
    const lowerIndex = this.linesToIndex(lowerLines.reverse());
    
    const upperTrigram = TRIGRAMS[upperIndex];
    const lowerTrigram = TRIGRAMS[lowerIndex];
    const name = `${upperTrigram.name}${lowerTrigram.name}`;
    const fullName = this.getHexagramFullName(upperTrigram, lowerTrigram);

    return {
      name,
      fullName,
      lines: newLines,
      upperTrigram,
      lowerTrigram,
      description: `${upperTrigram.name}上${lowerTrigram.name}下`,
      meaning: this.getHexagramMeaning(name),
      fiveElements: this.getFiveElements(upperTrigram, lowerTrigram)
    };
  }

  /**
   * 将三爻转换为数组索引
   * 三爻顺序：[上爻, 二爻, 初爻]
   * 返回 0-7 的索引值
   */
  private linesToIndex(lines: string[]): number {
    const binary = lines.join('');
    return parseInt(binary, 2);  // 直接返回 0-7
  }

  /**
   * 获取卦象含义（常见六十四卦）
   */
  private getHexagramMeaning(name: string): string {
    const meanings: Record<string, string> = {
      // 乾宫八卦
      '乾乾': '乾为天：刚健中正，纯阳无阴，象征天道的运行',
      '乾兑': '天泽履：脚踏实地，循礼而行',
      '乾离': '火天大有：火在天上，光明普照',
      '乾震': '雷天大壮：雷鸣于天，声势壮大',
      '乾巽': '风天小畜：风在天上，蓄积待发',
      '乾坎': '水天需：云上于天，等待时机',
      '乾艮': '山天大畜：蕴藏丰富，蓄以待用',
      // 兑宫八卦
      '兑乾': '泽天夬：泽在天上，决断之象',
      '兑兑': '兑为泽：喜悦和谐',
      '兑离': '泽火革：泽中有火，变革之象',
      '兑震': '泽雷随：泽中有雷，随从之象',
      '兑巽': '泽风大过：泽上有风，过度之象',
      '兑坎': '泽水困：泽中无水，困境之象',
      '兑艮': '山泽损：山下有泽，损失之象',
      // 离宫八卦
      '离乾': '天火同人：天下有火，同心之象',
      '离兑': '火泽睽：火与泽分，分离之象',
      '离离': '离为火：光明重叠，文明之象',
      '离震': '雷火丰：雷电交加，丰富之象',
      '离巽': '风火家人：风助火势，家庭之象',
      '离坎': '水火既济：水在火上，成功之象',
      '离艮': '山火贲：山下有火，文饰之象',
      // 震宫八卦
      '震乾': '天雷无妄：天雷滚动，无妄之象',
      '震兑': '泽雷随：泽中有雷，随缘之象',
      '震离': '火雷噬嗑：火与雷合，惩罚之象',
      '震震': '震为雷：震惊百里，行动之象',
      '震巽': '雷风恒：雷风相助，恒久之象',
      '震坎': '水雷屯：水中有雷，起始之象',
      '震艮': '山雷颐：山下有雷，颐养之象',
      // 巽宫八卦
      '巽乾': '天风姤：天下有风，邂逅之象',
      '巽兑': '泽风大过：泽上有风，过度之象',
      '巽离': '火风鼎：火上有风，鼎立之象',
      '巽震': '风雷益：风雷相助，利益之象',
      '巽巽': '巽为风：顺从入化，谦逊之象',
      '巽坎': '水风井：风在水上，井然之象',
      '巽艮': '山风蛊：山中有风，蛊惑之象',
      // 坎宫八卦
      '坎乾': '天水讼：天下有水，诉讼之象',
      '坎兑': '泽水困：泽中无水，困境之象',
      '坎离': '火水未济：火在水上，未完成之象',
      '坎震': '雷水解：雷在水上，解除之象',
      '坎巽': '风水涣：风在水上，散布之象',
      '坎坎': '坎为水：重重险阻，险陷之象',
      '坎艮': '山水蒙：山下有水，蒙昧之象',
      // 艮宫八卦
      '艮乾': '天山遁：天下有山，隐退之象',
      '艮兑': '泽山咸：山泽相通，感应之象',
      '艮离': '山火贲：山下有火，修饰之象',
      '艮震': '山雷颐：山下有雷，颐养之象',
      '艮巽': '风山渐：山上有风，渐进之象',
      '艮坎': '山水蒙：山上有水，蒙蔽之象',
      '艮艮': '艮为山：止步不前，静止之象',
      // 坤宫八卦
      '坤乾': '地天泰：天地交泰，吉祥之象',
      '坤兑': '泽地萃：泽在地上，聚集之象',
      '坤离': '火地晋：火在地上，进升之象',
      '坤震': '雷地豫：雷在地上，豫乐之象',
      '坤巽': '风地观：风在地上，观望之象',
      '坤坎': '水地比：水在地上，亲比之象',
      '坤艮': '山地剥：山在地上，剥落之象',
      '坤坤': '坤为地：柔顺厚重，纯阴无阳，象征地道的承载',
      '乾坤': '天地否：天在上，地在下，闭塞之象'
    };
    
    return meanings[name] || `${name}卦，变化之象`;
  }

  /**
   * 获取五行属性
   */
  private getFiveElements(upper: Trigram, lower: Trigram): {
    upper: string;
    lower: string;
    hexagram: string;
  } {
    return {
      upper: upper.wuXing,
      lower: lower.wuXing,
      hexagram: `${upper.wuXing}土${lower.wuXing}`
    };
  }

  /**
   * 生成简要说明
   */
  private generateExplanation(
    upper: Trigram,
    lower: Trigram,
    movingLine: number,
    num1: number,
    num2: number,
    num3: number
  ): string {
    return `上卦${upper.name}（数${num1}，${upper.direction}${upper.wuXing}）` +
           `下卦${lower.name}（数${num2}，${lower.direction}${lower.wuXing}），` +
           `${LINE_NAMES[movingLine - 1]}发动（数${num3}），` +
           `形成${upper.name}上${lower.name}下${movingLine}爻动之卦局。`;
  }

  /**
   * 获取策略名称
   */
  getName(): string {
    return 'meihua';
  }

  /**
   * 获取策略描述
   */
  getDescription(): string {
    return '梅花易数：基于三个数字的传统占卜方法，感应天地之数，洞悉变化之机';
  }
}
