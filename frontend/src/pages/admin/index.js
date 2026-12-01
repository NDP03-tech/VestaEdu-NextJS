import React, { useEffect, useState } from 'react';
import { Col, Row, Button, message } from 'antd';
import {
  FileAddOutlined,
  FileTextOutlined,
  BookOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import DashboardStatCard from './DashboardStatCard';
import RegistrationTableTabs from './RegistrationTableTabs';
import apiClient from '../../services/apiClient';
import { unwrapApiData } from '../../utils/apiResponse';

const Dashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalQuizzes: 0,
    passedToday: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiClient.get('/api/dashboard/stats');
        const data = unwrapApiData(res.data);
        setStats(data);
      } catch (err) {
        console.error('❌ Failed to fetch stats:', err);
        message.error('Error fetching stats');
      }
    };

    fetchStats();
  }, []);

  const handleCreateQuiz = async () => {
    try {
      const res = await apiClient.post('/api/quizzes', {
          title: 'Untitled Quiz',
          description: '',
          category: 'general',
      });
      const data = unwrapApiData(res.data);
      navigate(`/admin/quiz-builder/${data.id}`);
    } catch (err) {
      console.error('❌ Network error:', err);
    }
  };

  const actions = [
    {
      title: 'Create Quiz',
      description: 'Quickly create a new IELTS quiz.',
      icon: <FileAddOutlined />,
      onClick: handleCreateQuiz,
    },
    {
      title: 'Write Blog',
      description: 'Share educational knowledge.',
      icon: <FileTextOutlined />,
      onClick: () => navigate('/admin/adminBlog'),
    },
    {
      title: 'Add Course',
      description: 'Create a new course for IELTS, Grammar, etc.',
      icon: <BookOutlined />,
      onClick: () => navigate('/admin/adminCourse'),
    },
    {
      title: 'Create Event',
      description: 'Manage events.',
      icon: <TeamOutlined />,
      onClick: () => navigate('/admin/adminEvent'),
    },
  ];

  return (
    <div className="va-page">
      <section aria-labelledby="va-quick-actions">
        <h2 id="va-quick-actions" className="va-section-title">
          Quick Actions
        </h2>
        <Row gutter={[16, 16]}>
          {actions.map((item) => (
            <Col xs={24} sm={12} md={8} lg={6} key={item.title}>
              <div className="va-card va-action">
                <div className="va-chip-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <h3 className="va-action__title">{item.title}</h3>
                <p className="va-action__desc">{item.description}</p>
                <Button type="primary" icon={item.icon} onClick={item.onClick}>
                  {item.title}
                </Button>
              </div>
            </Col>
          ))}
        </Row>
      </section>

      <section aria-labelledby="va-quick-stats">
        <h2 id="va-quick-stats" className="va-section-title">
          Quick Stats
        </h2>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <DashboardStatCard
              title="Quizzes Passed Today"
              value={stats.passedToday}
              icon={<CheckCircleOutlined />}
              tone="success"
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <DashboardStatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={<UserOutlined />}
              tone="brand"
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <DashboardStatCard
              title="Total Quizzes"
              value={stats.totalQuizzes}
              icon={<BookOutlined />}
              tone="warning"
            />
          </Col>
        </Row>
      </section>

      <section aria-labelledby="va-recent">
        <h2 id="va-recent" className="va-section-title">
          Recent Registrations
        </h2>
        <RegistrationTableTabs />
      </section>
    </div>
  );
};

export default Dashboard;
