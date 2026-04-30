import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, InputNumber, Input, Button, Typography, Alert, Space, message } from 'antd';
import { ThunderboltOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { divinateMeiHua } from '@/services/divination';
import styles from './MeiHuaPage.module.css';

const { Title, Text, Paragraph } = Typography;

const { TextArea } = Input;

export default function MeiHuaPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: { number1: number; number2: number; number3: number; question: string }) => {
    setLoading(true);
    try {
      const res = await divinateMeiHua(values);
      if (res.code === 200) {
        // 有 recordId 则跳转结果页，否则跳转首页
        const recordId = res.data?.recordId;
        if (recordId) {
          navigate(`/divination/result/${recordId}`);
        } else {
          message.success('起卦成功！');
          navigate('/history');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/divination')}
        className={styles.backButton}
      >
        返回
      </Button>

      <Card className={styles.card}>
        <div className={styles.header}>
          <Title level={3}>☯ 梅花易数 - 数字起卦</Title>
          <Text type="secondary">心中默念所问之事，随口说出三个数字</Text>
        </div>

        <Alert
          message="起卦说明"
          description="请在心中想着所问的事情，然后随口说出三个 1-99 之间的数字。这三个数字代表天时、地利、人和，将决定您的卦象。"
          type="info"
          showIcon
          className={styles.alert}
        />

        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          size="large"
          className={styles.form}
        >
          <Space size="large" wrap className={styles.inputSpace}>
            <Form.Item
              name="number1"
              label="第一个数字（天时）"
              rules={[
                { required: true, message: '请输入第一个数字' },
                { type: 'number', min: 1, max: 99, message: '范围 1-99' },
              ]}
            >
              <InputNumber placeholder="1-99" className={styles.input} />
            </Form.Item>

            <Form.Item
              name="number2"
              label="第二个数字（地利）"
              rules={[
                { required: true, message: '请输入第二个数字' },
                { type: 'number', min: 1, max: 99, message: '范围 1-99' },
              ]}
            >
              <InputNumber placeholder="1-99" className={styles.input} />
            </Form.Item>

            <Form.Item
              name="number3"
              label="第三个数字（人和）"
              rules={[
                { required: true, message: '请输入第三个数字' },
                { type: 'number', min: 1, max: 99, message: '范围 1-99' },
              ]}
            >
              <InputNumber placeholder="1-99" className={styles.input} />
            </Form.Item>
          </Space>

          <Form.Item
            name="question"
            label="所求之事（选填）"
            rules={[
              { max: 200, message: '不超过200字' },
            ]}
          >
            <TextArea 
              placeholder="请简述您想求算的事情，如：今日运势、事业走向、感情姻缘等" 
              rows={3}
              maxLength={200}
              showCount
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              icon={<ThunderboltOutlined />}
              size="large"
              block
              className={styles.submitButton}
            >
              开始起卦
            </Button>
          </Form.Item>
        </Form>

        <Paragraph className={styles.tip}>
          💡 小提示：不必刻意思考数字，随口说出即可。数字越自然，心念越纯粹，卦象越准确。
        </Paragraph>
      </Card>
    </div>
  );
}
