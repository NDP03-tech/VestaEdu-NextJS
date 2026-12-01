import { theme as antdTheme } from "antd";

/**
 * Bảng màu cho antd ConfigProvider.
 * ĐỒNG BỘ với frontend/src/styles/admin-tokens.css (antd cần giá trị thật,
 * không đọc được var()). Đổi màu ở đây thì đổi cả bên CSS.
 */
export const PALETTE = {
  light: {
    bgApp: "#F4F6FA",
    bgSurface: "#FFFFFF",
    bgSurface2: "#F8FAFC",
    bgElevated: "#FFFFFF",
    border: "#E5E9F0",
    borderStrong: "#CBD5E1",
    text: "#0F172A",
    textMuted: "#475569",
    textSubtle: "#5B6B82",
    brand: "#4F46E5",
    brandHover: "#4338CA",
    brandSoft: "#EEF2FF",
    link: "#4F46E5",
    success: "#16A34A",
    warning: "#D97706",
    danger: "#DC2626",
    info: "#0284C7",
  },
  dark: {
    bgApp: "#0B1120",
    bgSurface: "#111A2E",
    bgSurface2: "#16213A",
    bgElevated: "#1A2742",
    border: "#26324D",
    borderStrong: "#34425F",
    text: "#E6EBF5",
    textMuted: "#B3BFD4",
    textSubtle: "#93A1BC",
    brand: "#5B5FF0",
    brandHover: "#6D70F5",
    brandSoft: "#1F2A55",
    link: "#A5B4FC",
    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#38BDF8",
  },
};

const FONT =
  'Inter, "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';

/** Trả về object `theme` cho <ConfigProvider theme={...}>. */
export function buildAntdTheme(mode) {
  const p = PALETTE[mode] || PALETTE.light;
  const isDark = mode === "dark";

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: p.brand,
      colorInfo: p.info,
      colorSuccess: p.success,
      colorWarning: p.warning,
      colorError: p.danger,
      colorLink: p.link,
      colorBgBase: p.bgSurface,
      colorBgContainer: p.bgSurface,
      colorBgElevated: p.bgElevated,
      colorBgLayout: p.bgApp,
      colorBorder: p.borderStrong,
      colorBorderSecondary: p.border,
      colorText: p.text,
      colorTextSecondary: p.textMuted,
      colorTextTertiary: p.textSubtle,
      colorTextPlaceholder: p.textSubtle,
      borderRadius: 10,
      borderRadiusSM: 6,
      borderRadiusLG: 14,
      fontFamily: FONT,
      fontSize: 14,
      controlHeight: 38,
      boxShadowSecondary: isDark
        ? "0 12px 32px rgba(0,0,0,.55)"
        : "0 12px 32px rgba(15,23,42,.14)",
    },
    components: {
      Layout: {
        bodyBg: p.bgApp,
        headerBg: "transparent",
        siderBg: isDark ? "#0A0F1E" : "#0F172A",
        triggerBg: isDark ? "#0A0F1E" : "#0F172A",
      },
      Menu: {
        // Menu trong Sider luôn dùng theme="dark" (nền tối ở cả hai chế độ)
        darkItemBg: "transparent",
        darkSubMenuItemBg: "transparent",
        darkItemColor: "#CBD5E1",
        darkItemHoverBg: "rgba(255,255,255,.06)",
        darkItemHoverColor: "#FFFFFF",
        darkItemSelectedBg: "rgba(129,140,248,.18)",
        darkItemSelectedColor: "#FFFFFF",
        darkGroupTitleColor: "#8A99B1",
        itemBorderRadius: 8,
        itemMarginInline: 10,
        itemHeight: 42,
        iconSize: 17,
      },
      Table: {
        headerBg: p.bgSurface2,
        headerColor: p.textMuted,
        headerSplitColor: "transparent",
        rowHoverBg: isDark ? "#1A2742" : "#F8FAFF",
        borderColor: p.border,
        cellPaddingBlock: 14,
      },
      Card: {
        colorBorderSecondary: p.border,
        borderRadiusLG: 14,
      },
      Button: {
        fontWeight: 500,
        primaryShadow: "none",
        defaultShadow: "none",
      },
      Input: { activeShadow: `0 0 0 3px ${isDark ? "rgba(165,180,252,.35)" : "rgba(79,70,229,.25)"}` },
      Tag: { defaultBg: p.bgSurface2 },
      Drawer: { colorBgElevated: p.bgSurface },
      Modal: { contentBg: p.bgElevated, headerBg: p.bgElevated },
    },
  };
}

/**
 * Các route đã được rà soát để hiển thị đúng ở dark mode.
 * Trang nào còn màu hard-code (#fff, bg-white...) thì CHƯA thêm vào đây;
 * khi ở trang đó theme bị ép về light để không bị chữ tối trên nền tối.
 * Cách bật thêm một trang: sửa màu hard-code sang token, rồi thêm path vào mảng.
 */
export const DARK_READY_PATHS = [
  "/admin",
  "/admin/dashboard",
  "/admin/adminUser",
  "/admin/adminBlog",
  "/admin/adminCourse",
  "/admin/adminEvent",
  "/admin/instructors",
  "/admin/quiz-manage",
  "/admin/classes",
  "/admin/categories",
];

// Trang con (vd. /admin/class/12, /admin/grades/5) theo cùng quy tắc với trang cha.
const DARK_READY_PREFIXES = [
  "/admin/class/",
  "/admin/grades/",
  "/admin/quiz-builder/",
  "/admin/quizzes/",
  "/admin/preview/",
];

export const isDarkReady = (pathname) => {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return (
    DARK_READY_PATHS.includes(clean) ||
    DARK_READY_PREFIXES.some((prefix) => clean.startsWith(prefix))
  );
};
