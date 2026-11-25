import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ConfigProvider } from "antd";
import { useLocation } from "react-router-dom";
import { buildAntdTheme, isDarkReady } from "./adminTheme";

const STORAGE_KEY = "vesta-admin-theme";
const AdminThemeContext = createContext(null);

const readStored = () => {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null; // private mode / bị chặn storage
  }
};

const systemPrefersDark = () => {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
};

/**
 * Bọc toàn bộ khu /admin:
 *  - gắn data-admin-theme lên <html> để token CSS (admin-tokens.css) có hiệu lực
 *  - cấp theme cho antd (kể cả Modal/Dropdown render ra portal)
 *  - gỡ thuộc tính khi rời khu admin để không ảnh hưởng phần còn lại của app
 */
export function AdminThemeProvider({ children }) {
  const { pathname } = useLocation();
  const [preferred, setPreferred] = useState(
    () => readStored() ?? (systemPrefersDark() ? "dark" : "light"),
  );

  const darkReady = isDarkReady(pathname);
  const mode = darkReady ? preferred : "light";

  const setMode = useCallback((next) => {
    setPreferred(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* bỏ qua: chỉ mất khả năng nhớ lựa chọn */
    }
  }, []);

  const toggle = useCallback(
    () => setMode(preferred === "dark" ? "light" : "dark"),
    [preferred, setMode],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-admin-theme", mode);
    return () => root.removeAttribute("data-admin-theme");
  }, [mode]);

  const antdTheme = useMemo(() => buildAntdTheme(mode), [mode]);
  const value = useMemo(
    () => ({ mode, preferred, darkReady, setMode, toggle }),
    [mode, preferred, darkReady, setMode, toggle],
  );

  return (
    <AdminThemeContext.Provider value={value}>
      <ConfigProvider theme={antdTheme}>{children}</ConfigProvider>
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) throw new Error("useAdminTheme must be used inside AdminThemeProvider");
  return ctx;
}
