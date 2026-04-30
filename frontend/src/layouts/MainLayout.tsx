import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Typography } from 'antd';
import { UserOutlined, LogoutOutlined, HistoryOutlined, ReadOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/utils/auth';
import styles from './MainLayout.module.css';

const { Header, Content } = Layout;
const { Text } = Typography;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  return (
    <Layout className={styles.layout}>
      <Header className={styles.header}>
        <div className={styles.logo}>
          <ReadOutlined style={{ fontSize: 24, marginRight: 8 }} />
          <span>梅花易数</span>
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          defaultSelectedKeys={['home']}
          className={styles.menu}
          items={[
            {
              key: 'home',
              label: <Link to="/">首页</Link>
            },
            {
              key: 'divination',
              label: <Link to="/divination">开始占卜</Link>
            },
            {
              key: 'history',
              label: <Link to="/history">历史记录</Link>
            }
          ]}
        />
        <div className={styles.userArea}>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className={styles.userInfo}>
              <Avatar icon={<UserOutlined />} />
              <Text className={styles.username}>{user?.username}</Text>
            </div>
          </Dropdown>
        </div>
      </Header>
      <Content className={styles.content}>
        <Outlet />
      </Content>
    </Layout>
  );
};

export default MainLayout;
