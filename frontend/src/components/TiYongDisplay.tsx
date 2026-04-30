import { Typography, Row, Col, Tag } from 'antd';
import styles from './TiYongDisplay.module.css';

const { Text } = Typography;

// 五行颜色
const WUXING_COLORS: Record<string, string> = {
  '金': '#FFD700',
  '木': '#228B22',
  '水': '#4169E1',
  '火': '#FF4500',
  '土': '#8B4513'
};

// 生克关系
const WUXING_RELATIONS: Record<string, { generated?: string; controls?: string; same?: string }> = {
  '金': { generated: '水', controls: '木' },
  '木': { generated: '火', controls: '土' },
  '水': { generated: '木', controls: '火' },
  '火': { generated: '土', controls: '金' },
  '土': { generated: '金', controls: '水' }
};

// 判断生克关系
const getRelation = (from: string, to: string): string => {
  if (from === to) return '比和';
  const relation = WUXING_RELATIONS[from];
  if (relation?.generated === to) return '相生';
  if (relation?.controls === to) return '相克';
  return '';
};

// 获取关系颜色
const getRelationColor = (relation: string): string => {
  switch (relation) {
    case '相生': return '#52c41a';
    case '相克': return '#f5222d';
    case '比和': return '#1890ff';
    default: return '#999';
  }
};

interface TrigramInfo {
  name: string;
  symbol?: string;
  wuXing?: string;
}

interface TiYongDisplayProps {
  tiHexagram?: string;       // 体卦
  yongHexagram?: string;      // 用卦
  changingHexagram?: string;  // 变卦
  tiTrigram?: TrigramInfo;    // 体卦信息
  yongTrigram?: TrigramInfo;  // 用卦信息
  changingTrigram?: TrigramInfo; // 变卦信息
  movingLine?: number;        // 动爻
}

export default function TiYongDisplay({
  tiHexagram = '乾',
  yongHexagram = '坤',
  tiTrigram,
  yongTrigram,
  movingLine = 1
}: TiYongDisplayProps) {
  // 获取五行属性
  const tiWuXing = tiTrigram?.wuXing || '金';
  const yongWuXing = yongTrigram?.wuXing || '土';

  // 计算关系
  const tiToYong = getRelation(tiWuXing, yongWuXing);
  const yongToTi = getRelation(yongWuXing, tiWuXing);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text strong>体用分析</Text>
      </div>
      
      <Row gutter={16} justify="center">
        {/* 体卦 */}
        <Col style={{ textAlign: 'center' }}>
          <div className={styles.hexagramBox}>
            <Text type="secondary" className={styles.label}>体卦</Text>
            <Text strong className={styles.hexagramName}>{tiHexagram}</Text>
            {tiTrigram?.wuXing && (
              <Tag 
                color={WUXING_COLORS[tiTrigram.wuXing]} 
                className={styles.wuXingTag}
              >
                {tiTrigram.wuXing}
              </Tag>
            )}
          </div>
        </Col>

        {/* 关系箭头 */}
        <Col style={{ textAlign: 'center', display: 'flex', alignItems: 'center', flexDirection: 'column', justifyContent: 'center' }}>
          <div className={styles.relationArea}>
            <div className={styles.relationItem}>
              <Text className={styles.relationLabel}>体→用</Text>
              <Text 
                strong 
                style={{ color: getRelationColor(tiToYong), fontSize: 16 }}
              >
                {tiToYong || '—'}
              </Text>
            </div>
            <div className={styles.relationItem}>
              <Text className={styles.relationLabel}>用→体</Text>
              <Text 
                strong 
                style={{ color: getRelationColor(yongToTi), fontSize: 16 }}
              >
                {yongToTi || '—'}
              </Text>
            </div>
          </div>
        </Col>

        {/* 用卦 */}
        <Col style={{ textAlign: 'center' }}>
          <div className={styles.hexagramBox}>
            <Text type="secondary" className={styles.label}>用卦</Text>
            <Text strong className={styles.hexagramName}>{yongHexagram}</Text>
            {yongTrigram?.wuXing && (
              <Tag 
                color={WUXING_COLORS[yongTrigram.wuXing]}
                className={styles.wuXingTag}
              >
                {yongTrigram.wuXing}
              </Tag>
            )}
          </div>
        </Col>
      </Row>

      {/* 关系说明 */}
      <div className={styles.explanation}>
        <Text type="secondary" className={styles.explanationText}>
          {getExplanation(tiWuXing, yongWuXing, tiToYong, yongToTi)}
        </Text>
      </div>
    </div>
  );
}

// 生成关系说明
function getExplanation(
  tiWuXing: string, 
  yongWuXing: string, 
  tiToYong: string,
  yongToTi: string
): string {
  if (tiToYong === '相生' || yongToTi === '相生') {
    return '体卦生用卦，主消耗、付出，事宜积极行动但需防耗损。';
  }
  if (tiToYong === '相克' || yongToTi === '相克') {
    return '体卦克用卦，主阻碍、困难，需耐心等待时机。';
  }
  if (tiToYong === '比和' && yongToTi === '比和') {
    return '体用比和，主和谐、稳定，事宜守成、蓄势待发。';
  }
  if (tiWuXing === yongWuXing) {
    return '体用同五行，主自身事务，事宜独立自主。';
  }
  return `${tiWuXing}与${yongWuXing}相互作用，变化微妙。`;
}
