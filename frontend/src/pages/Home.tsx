import React from 'react';
import { Card, Button, Typography, Row, Col } from 'antd';
import { Link } from 'react-router-dom';
import { PlayCircleOutlined, HistoryOutlined, RobotOutlined } from '@ant-design/icons';
import styles from './Home.module.css';

const { Title, Paragraph } = Typography;

const Home: React.FC = () => {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <Title level={1} className={styles.title}>
          梅花易数
        </Title>
        <Paragraph className={styles.subtitle}>
          AI 智能占卜 · 传承千年智慧 · 洞悉未来玄机
        </Paragraph>
      </div>

      <Row gutter={[24, 24]} className={styles.features}>
        <Col xs={24} md={8}>
          <Card className={styles.featureCard} hoverable>
            <div className={styles.featureIcon}>
              <PlayCircleOutlined />
            </div>
            <Title level={4}>数字起卦</Title>
            <Paragraph>
              输入三个随机数字，即可获得完整的梅花易数卦象解读。
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className={styles.featureCard} hoverable>
            <div className={styles.featureIcon}>
              <RobotOutlined />
            </div>
            <Title level={4}>AI 解读</Title>
            <Paragraph>
              结合 DeepSeek AI，为您提供专业、深入的卦象分析。
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className={styles.featureCard} hoverable>
            <div className={styles.featureIcon}>
              <HistoryOutlined />
            </div>
            <Title level={4}>历史记录</Title>
            <Paragraph>
              保存您的每一次占卜记录，随时回顾与追问。
            </Paragraph>
          </Card>
        </Col>
      </Row>

      <div className={styles.cta}>
        <Link to="/divination">
          <Button type="primary" size="large" shape="round">
            立即开始占卜
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Home;
