import { Row, Col, Typography, Divider } from 'antd';
import styles from './HexagramDisplay.module.css';

const { Text } = Typography;

// 八卦符号映射
const TRIGRAM_SYMBOLS: Record<string, string> = {
  '乾': '☰', '兑': '☱', '离': '☲', '震': '☳',
  '巽': '☴', '坎': '☵', '艮': '☶', '坤': '☷'
};

// 获取字符串值
function getStringValue(value: any): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && value.name) return value.name;
  return '';
}

// 获取爻线数组
// 八卦三爻顺序：从上到下 [上爻, 二爻, 初爻]
// 二进制计算得到索引：parseInt([上爻,二爻,初爻].join(''), 2)
function getHexagramLines(name: string): string[] {
  const linesMap: Record<string, string[]> = {
    '乾': ['0', '0', '0'],  // "000" -> 0
    '兑': ['0', '0', '1'],  // "001" -> 1
    '离': ['0', '1', '0'],  // "010" -> 2
    '震': ['0', '1', '1'],  // "011" -> 3
    '巽': ['1', '0', '0'],  // "100" -> 4
    '坎': ['1', '0', '1'],  // "101" -> 5
    '艮': ['1', '1', '0'],  // "110" -> 6
    '坤': ['1', '1', '1'],  // "111" -> 7
  };
  
  if (!name || name.length < 2) return ['1', '1', '1', '1', '1', '1'];
  
  const upper = name[0];
  const lower = name[1];
  
  const upperLines = linesMap[upper] || linesMap['乾'];
  const lowerLines = linesMap[lower] || linesMap['坤'];
  
  // 数组从左往右对应从下往上（初爻→上爻）
  // 渲染从上往下，需要反转数组
  return [...lowerLines, ...upperLines].reverse();
}

// 爻名称（从下往上）
const LINE_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

interface Props {
  result: any;
}

export default function HexagramDisplay({ result }: Props) {
  const hexagramName = getStringValue(result.hexagram);
  const upperTrigramName = getStringValue(result.upperTrigram);
  const lowerTrigramName = getStringValue(result.lowerTrigram);
  const movingLine = result.movingLine || 1;
  
  // 动爻从下往上数：1=初爻（最下），2=二爻...6=上爻（最上）
  // 数组从上往下渲染（index 0在最上，index 5在最下），需要转换
  // movingLine=1（初爻）-> visualIndex=5（数组第6个，最下）
  // movingLine=2（二爻）-> visualIndex=4（数组第5个）
  // movingLine=6（上爻）-> visualIndex=0（数组第1个，最上）
  const visualIndex = 6 - movingLine;
  const movingLineIndex = Math.max(0, Math.min(5, visualIndex));
  const changingHexagramName = getStringValue(result.changingHexagram);
  const explanation = getStringValue(result.explanation);
  
  const hexagramLines = getHexagramLines(hexagramName);
  // 变卦：只有动爻位置的爻取反
  const changingLines = hexagramLines.map((line, i) => 
    i === movingLineIndex ? (line === '0' ? '1' : '0') : line
  );
  
  const upperSymbol = TRIGRAM_SYMBOLS[upperTrigramName] || '☰';
  const lowerSymbol = TRIGRAM_SYMBOLS[lowerTrigramName] || '☱';

  return (
    <div className={styles.container}>
      <Row gutter={32} justify="center" align="middle">
        {/* 本卦 */}
        <Col style={{ textAlign: 'center' }}>
          <Text type="secondary">本卦</Text>
          <div className={styles.symbols}>
            {hexagramLines.map((line, i) => (
              <div key={i} className={styles.yao}>
                <span className={`${line === '0' ? styles.yang : styles.yin} ${i === movingLineIndex ? styles.moving : ''}`}>
                  {line === '0' ? '⚊' : '⚋'}
                  {i === movingLineIndex && <span className={styles.movingDot}>·</span>}
                </span>
              </div>
            ))}
          </div>
          <Text strong>{hexagramName}</Text>
        </Col>

        {/* 动爻 */}
        <Col>
          <div className={styles.dongYao}>
            <Text type="warning" strong>⚡</Text>
            <Text type="warning">{LINE_NAMES[movingLine - 1]}</Text>
            <Text type="secondary" style={{fontSize: '12px'}}>
              第{movingLine}爻
            </Text>
          </div>
          <div className={styles.centerTrigram}>
            <Text type="secondary">{upperSymbol}上 · {lowerSymbol}下</Text>
          </div>
        </Col>

        {/* 变卦 */}
        <Col style={{ textAlign: 'center' }}>
          <Text type="secondary">变卦</Text>
          <div className={styles.symbols}>
            {changingLines.map((line: string, i: number) => (
              <div key={i} className={styles.yao}>
                <span className={`${line === '0' ? styles.yang : styles.yin} ${i === movingLineIndex ? styles.moving : ''}`}>
                  {line === '0' ? '⚊' : '⚋'}
                </span>
              </div>
            ))}
          </div>
          <Text strong>{changingHexagramName}</Text>
        </Col>
      </Row>

      <Divider />

      {/* 卦象说明 */}
      <div className={styles.meaning}>
        {explanation && <Text>{explanation}</Text>}
        <div className={styles.trigramDetails}>
          <Text type="secondary">
            {upperTrigramName}上{lowerTrigramName}下 · {LINE_NAMES[movingLine - 1]}动
          </Text>
        </div>
      </div>
    </div>
  );
}
