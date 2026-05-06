import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Card, Typography, Button, Tag, Space, Modal, message } from 'antd';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { getHistory, deleteRecord, type DivinationRecord } from '@/services/divination';
import dayjs from 'dayjs';
import styles from './History.module.css';

const { Title } = Typography;

// 八卦符号映射
const TRIGRAM_SYMBOLS: Record<string, string> = {
  '乾': '☰', '兑': '☱', '离': '☲', '震': '☳',
  '巽': '☴', '坎': '☵', '艮': '☶', '坤': '☷',
};

// 六十四卦完整名称映射（上卦+下卦 -> 完整名称）
const HEXAGRAM_FULL_NAMES: Record<string, string> = {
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
  '坤巽': '风地观', '坤坎': '水地比', '坤艮': '山地剥', '坤坤': '坤为地',
  '乾坤': '天地否'
};

export default function History() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<DivinationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const fetchRecords = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await getHistory(page, pageSize);
      if (res.code === 200) {
        setRecords(res.data.records);
        setPagination({
          current: res.data.pagination?.page || page,
          pageSize: res.data.pagination?.pageSize || pageSize,
          total: res.data.pagination?.total || 0,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDelete = (record: DivinationRecord) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条占卜记录吗？',
      okText: '删除',
      okType: 'danger',
      onOk: async () => {
        const res = await deleteRecord(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          fetchRecords(pagination.current, pagination.pageSize);
        }
      },
    });
  };

  const columns = [
    {
      title: '日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '占卜方式',
      dataIndex: 'method',
      key: 'method',
      render: (text: string) => (
        <Tag color={text === 'meihua' ? 'blue' : 'default'}>
          {text === 'meihua' ? '梅花易数' : text}
        </Tag>
      ),
    },
    {
      title: '卦象',
      key: 'result',
      render: (_: any, record: DivinationRecord) => {
        const result = record.resultData;
        console.log('resultData:', JSON.stringify(result, null, 2));
        const hexagram = result.hexagram || '';
        const upperTrigram = typeof result.upperTrigram === 'string' 
          ? result.upperTrigram 
          : result.upperTrigram?.name || '';
        const lowerTrigram = typeof result.lowerTrigram === 'string' 
          ? result.lowerTrigram 
          : result.lowerTrigram?.name || '';
        const upperSymbol = TRIGRAM_SYMBOLS[upperTrigram] || '';
        const lowerSymbol = TRIGRAM_SYMBOLS[lowerTrigram] || '';
        // 优先使用 fullName，其次使用映射表查找，最后使用组合名称
        const fullName = result.fullName 
          || HEXAGRAM_FULL_NAMES[hexagram] 
          || HEXAGRAM_FULL_NAMES[`${upperTrigram}${lowerTrigram}`]
          || hexagram 
          || `${upperTrigram}${lowerTrigram}`;
        
        return (
          <Space direction="vertical" size={0}>
            <Space>
              <span style={{ fontSize: 18 }}>{upperSymbol}{lowerSymbol}</span>
              <span style={{ fontWeight: 500 }}>{fullName}</span>
            </Space>
            <span className={styles.small}>动爻: 第{result.movingLine}爻</span>
          </Space>
        );
      },
    },
    {
      title: '解读',
      key: 'interpretation',
      render: (_: any, record: DivinationRecord) => (
        record.interpretation ? (
          <span className={styles.hasInterpretation}>已解读</span>
        ) : (
          <span className={styles.noInterpretation}>未解读</span>
        )
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: DivinationRecord) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/divination/result/${record.id}`)}
          >
            查看
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Title level={3} className={styles.title}>📜 占卜历史</Title>

      <Card className={styles.card}>
        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            onChange: (page, pageSize) => fetchRecords(page, pageSize),
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>
    </div>
  );
}
