import React, { useState } from "react";
import { Layout, Menu, Avatar, Dropdown, Badge, Tooltip, Button } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  LogoutOutlined,
  BellOutlined,
  SettingOutlined,
  ReadOutlined,
  CalendarOutlined,
  AppstoreOutlined,
  TeamOutlined,
  SolutionOutlined,
  ScheduleOutlined,
  SunOutlined,
  MoonOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { AdminThemeProvider, useAdminTheme } from "./AdminThemeProvider";

const { Header, Sider, Content } = Layout;

// Tiêu đề + mô tả ngắn cho từng trang (hiển thị ở Header)
const PAGE_META = {
  "/admin": { title: "Dashboard", subtitle: "Tổng quan hoạt động của hệ thống" },
  "/admin/dashboard": { title: "Dashboard", subtitle: "Tổng quan hoạt động của hệ thống" },
  "/admin/adminUser": { title: "Users", subtitle: "Quản lý tài khoản học viên, giáo viên và quản trị viên" },
  "/admin/adminBlog": { title: "Blog", subtitle: "Bài viết chia sẻ kiến thức" },
  "/admin/adminCourse": { title: "Courses", subtitle: "Khoá học IELTS, Grammar và các khoá khác" },
  "/admin/adminEvent": { title: "Events", subtitle: "Sự kiện và lịch hoạt động" },
  "/admin/instructors": { title: "Instructors", subtitle: "Đội ngũ giảng viên" },
  "/admin/quiz-manage": { title: "Quiz Management", subtitle: "Tạo, chỉnh sửa và xuất bản đề" },
  "/admin/classes": { title: "Classes", subtitle: "Lớp học và đề được giao" },
  "/admin/categories": { title: "Categories", subtitle: "Phân loại đề và nội dung" },
};

const iconStyle = { fontSize: 17 };

const MENU_ITEMS = [
  {
    key: "/admin/dashboard",
    icon: <DashboardOutlined style={iconStyle} />,
    label: "Dashboard",
  },
  {
    type: "group",
    label: "Học tập",
    children: [
      { key: "/admin/quiz-manage", icon: <ReadOutlined style={iconStyle} />, label: "Quiz Manage" },
      { key: "/admin/classes", icon: <ScheduleOutlined style={iconStyle} />, label: "Classes" },
      { key: "/admin/adminCourse", icon: <BookOutlined style={iconStyle} />, label: "Courses" },
      { key: "/admin/categories", icon: <AppstoreOutlined style={iconStyle} />, label: "Categories" },
    ],
  },
  {
    type: "group",
    label: "Con người",
    children: [
      { key: "/admin/adminUser", icon: <TeamOutlined style={iconStyle} />, label: "Users" },
      { key: "/admin/instructors", icon: <SolutionOutlined style={iconStyle} />, label: "Instructors" },
    ],
  },
  {
    type: "group",
    label: "Nội dung",
    children: [
      { key: "/admin/adminBlog", icon: <FileTextOutlined style={iconStyle} />, label: "Blog" },
      { key: "/admin/adminEvent", icon: <CalendarOutlined style={iconStyle} />, label: "Events" },
    ],
  },
];

// Trang con (vd. /admin/quiz-builder/12) vẫn làm sáng mục menu cha tương ứng
const SECTION_PREFIXES = [
  ["/admin/quiz-builder", "/admin/quiz-manage"],
  ["/admin/quiz-preview", "/admin/quiz-manage"],
  ["/admin/preview", "/admin/quiz-manage"],
  ["/admin/quizzes", "/admin/quiz-manage"],
  ["/admin/class/", "/admin/classes"],
  ["/admin/grades", "/admin/adminUser"],
  ["/admin/results", "/admin/adminUser"],
];

const resolveSelectedKey = (pathname) => {
  const clean = pathname.replace(/\/+$/, "") || "/admin";
  if (clean === "/admin") return "/admin/dashboard";
  const hit = SECTION_PREFIXES.find(([prefix]) => clean.startsWith(prefix));
  return hit ? hit[1] : clean;
};

const AdminShell = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { mode, toggle, darkReady } = useAdminTheme();

  const selectedKey = resolveSelectedKey(location.pathname);
  const meta = PAGE_META[location.pathname.replace(/\/+$/, "") || "/admin"] ||
    PAGE_META[selectedKey] || { title: "Vesta Academy", subtitle: "" };

  const logout = () => {
    onLogout?.();
    navigate("/login");
  };

  const handleMenuClick = ({ key }) => {
    if (key === "logout") logout();
    else navigate(key);
  };

  const userMenuItems = [
    { key: "profile", icon: <UserOutlined />, label: "Profile" },
    { key: "settings", icon: <SettingOutlined />, label: "Settings" },
    { type: "divider" },
    { key: "logout", icon: <LogoutOutlined />, label: "Logout", danger: true },
  ];

  const siderWidth = collapsed ? 72 : 248;

  return (
    <Layout className="va-shell">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={72}
        width={248}
        style={{
          overflow: "auto",
          height: "100vh",
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          borderRight: "1px solid var(--va-sider-border)",
        }}
      >
        <div className="va-brand" style={{ justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? 0 : undefined }}>
          <span className="va-brand__mark" aria-hidden="true">V</span>
          {!collapsed && (
            <span className="va-brand__name">
              Vesta Admin
              <span className="va-brand__tag">IELTS PRACTICE</span>
            </span>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={handleMenuClick}
          items={MENU_ITEMS}
          style={{ borderRight: 0, marginTop: 12, paddingBottom: 72 }}
        />

        <div
          style={{
            position: "absolute",
            bottom: 48,
            left: 0,
            right: 0,
            borderTop: "1px solid var(--va-sider-border)",
            paddingTop: 8,
          }}
        >
          <Menu
            theme="dark"
            mode="inline"
            selectable={false}
            onClick={handleMenuClick}
            style={{ borderRight: 0 }}
            items={[
              {
                key: "logout",
                icon: <LogoutOutlined style={iconStyle} />,
                label: "Logout",
                danger: true,
              },
            ]}
          />
        </div>
      </Sider>

      <Layout style={{ marginLeft: siderWidth, transition: "margin-left .2s", background: "transparent" }}>
        <Header className="va-header" style={{ height: "var(--va-header-h)", lineHeight: "normal" }}>
          <div>
            <h1 className="va-header__title">{meta.title}</h1>
            {meta.subtitle && <p className="va-header__subtitle">{meta.subtitle}</p>}
          </div>

          <div className="va-header__actions">
            <Tooltip
              title={
                darkReady
                  ? mode === "dark"
                    ? "Chuyển sang giao diện sáng"
                    : "Chuyển sang giao diện tối"
                  : "Trang này chưa hỗ trợ giao diện tối"
              }
            >
              <Button
                type="text"
                shape="circle"
                disabled={!darkReady}
                onClick={toggle}
                aria-label="Đổi giao diện sáng/tối"
                aria-pressed={mode === "dark"}
                icon={mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
              />
            </Tooltip>

            <Badge count={5} size="small">
              <Button type="text" shape="circle" aria-label="Thông báo" icon={<BellOutlined style={{ fontSize: 18 }} />} />
            </Badge>

            <Dropdown
              menu={{ items: userMenuItems, onClick: handleMenuClick }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <button
                type="button"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "transparent",
                  border: 0,
                  cursor: "pointer",
                  padding: 4,
                  color: "inherit",
                }}
              >
                <Avatar size={36} style={{ background: "var(--va-brand)" }} icon={<UserOutlined />} />
                <span className="va-user__text" style={{ display: "flex", flexDirection: "column", lineHeight: 1.25, textAlign: "left" }}>
                  <strong style={{ fontSize: 14, color: "var(--va-text)" }}>Admin User</strong>
                  <span style={{ fontSize: 12, color: "var(--va-text-subtle)" }}>Administrator</span>
                </span>
              </button>
            </Dropdown>
          </div>
        </Header>

        <Content className="va-content" style={{ width: "100%" }}>
          <div className="va-surface">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

const AdminLayout = ({ onLogout }) => (
  <AdminThemeProvider>
    <AdminShell onLogout={onLogout} />
  </AdminThemeProvider>
);

export default AdminLayout;
