import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Typography, Skeleton, Divider, message } from 'antd';
import { ArrowLeftOutlined, CommentOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import { getRecord, interpretHexagram } from '@/services/divination';
import type { DivinationRecord } from '@/services/divination';
import HexagramDisplay from '@/components/HexagramDisplay';
import ChatBox from '@/components/ChatBox';
import styles from './ResultPage.module.css';

const { Title, Text } = Typography;

// TODO: 处理对象渲染问题
function safeString(val: any): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && val.name) return val.name;
  return '';
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [record, setRecord] = useState<DivinationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [interpreting, setInterpreting] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (id) {
      getRecord(Number(id)).then(res => {
        if (res.code === 200) {
          setRecord(res.data?.record || res.data);
        }
      }).finally(() => setLoading(false));
    }
  }, [id]);

  const handleInterpret = async () => {
    if (!id) return;
    setInterpreting(true);
    try {
      const res = await interpretHexagram(Number(id));
      console.log('API 返回:', res);
      console.log('interpretation 值:', res.data?.interpretation);
      if (res.code === 200) {
        const interpretation = res.data?.interpretation;
        if (interpretation) {
          setRecord(prev => prev ? { ...prev, interpretation } : null);
          message.success('解读生成成功');
        } else {
          message.error('解读内容为空');
        }
      } else {
        message.error(res.message || '解读生成失败');
      }
    } catch (error: any) {
      console.error('AI 解读错误:', error);
      const errorMsg = error?.response?.data?.message || error?.message || '解读生成失败';
      message.error(errorMsg);
    } finally {
      setInterpreting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <Card className={styles.card}>
          <Skeleton active paragraph={{ rows: 10 }} />
        </Card>
      </div>
    );
  }

  if (!record) {
    return (
      <div className={styles.container}>
        <Card className={styles.card}>
          <Text>记录不存在</Text>
          <Button onClick={() => navigate('/history')}>查看历史</Button>
        </Card>
      </div>
    );
  }

  const result = record.resultData;
  const hexagramName = safeString(result.hexagram);
  const upperName = safeString(result.upperTrigram);
  const lowerName = safeString(result.lowerTrigram);
  const fullName = safeString(result.fullName) || hexagramName;
  const meaning = safeString(result.meaning);

  return (
    <div className={styles.container}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/history')}
        className={styles.backButton}
      >
        返回历史
      </Button>

      <Card className={styles.card}>
        <div className={styles.header}>
          <Title level={2}>☯ {fullName}</Title>
          <Text type="secondary">
            {upperName}上 · {lowerName}下 · 第{result.movingLine}爻动
          </Text>
          {meaning && (
            <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
              {meaning}
            </Text>
          )}
          {record.question && (
            <Text type="secondary" style={{ display: 'block', marginTop: 8, color: '#1890ff' }}>
              📝 所求之事：{record.question}
            </Text>
          )}
        </div>

        <Divider />

        {/* 卦象展示 */}
        <HexagramDisplay result={result} />

        <Divider />

        {/* 输入数字说明 */}
        <div className={styles.tiyong}>
          <Text type="secondary">
            输入数字：{result.inputNumbers ? result.inputNumbers.join(' · ') : '无记录'}
          </Text>
        </div>

        <Divider />

        {/* AI 解读 */}
        <div className={styles.interpretation}>
          <Title level={5}>AI 解读</Title>
          {record.interpretation ? (
            <div className={styles.markdownContent}>
              <ReactMarkdown>{record.interpretation}</ReactMarkdown>
            </div>
          ) : (
            <Button
              type="primary"
              loading={interpreting}
              onClick={handleInterpret}
              className={styles.interpretButton}
            >
              生成解读
            </Button>
          )}
        </div>

        {/* 追问对话 */}
        {record.interpretation && (
          <>
            <Divider />
            <Button
              type="link"
              icon={<CommentOutlined />}
              onClick={() => setShowChat(!showChat)}
            >
              {showChat ? '收起对话' : '向 AI 追问'}
            </Button>
            {showChat && <ChatBox recordId={record.id} conversations={record.conversations || []} onUpdate={setRecord} />}
          </>
        )}
      </Card>
    </div>
  );
}
