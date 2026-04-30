import React from 'react';
import { Card, Typography, Row, Col, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import styles from './Divination.module.css';

const { Title, Paragraph } = Typography;

const Divination: React.FC = () => {
  const navigate = useNavigate();

  const methods = [
    {
      id: 'meihua',
      name: '梅花易数',
      description: '基于三个随机数字的传统占卜方法，通过感应天地之数来洞悉变化之机',
      icon: '🍃',
      color: '#52c41a',
      path: '/divination/meihua'
    }
  ];

  return (
    <div className={styles.container}>
      <Title level={2} className={styles.title}>选择占卜方式</Title>
      <Paragraph className={styles.subtitle}>
        请选择您想要使用的占卜方法，每种方法都有其独特的原理和解读方式
      </Paragraph>
      
      <Row gutter={[24, 24]} className={styles.methodList}>
        {methods.map((method) => (
          <Col xs={24} md={12} key={method.id}>
            <Card 
              className={styles.methodCard}
              hoverable
              onClick={() => navigate(method.path)}
            >
              <div className={styles.iconWrapper} style={{ backgroundColor: method.color }}>
                <span className={styles.icon}>{method.icon}</span>
              </div>
              <div className={styles.content}>
                <Title level={4}>{method.name}</Title>
                <Paragraph>{method.description}</Paragraph>
                <Button type="primary" style={{ backgroundColor: method.color }}>
                  开始占卜
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Divination;
