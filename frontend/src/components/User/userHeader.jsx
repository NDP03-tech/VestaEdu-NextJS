import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Dropdown } from "antd";
import { logout } from "../../services/authService";
import { ClipboardList, BarChart3, LogOut, UserRound, AlignJustify, X, ChevronDown } from "lucide-react";

const NAV_ITEMS = [
  { to: "/user/quizzes", label: "My Quizzes", icon: ClipboardList },
  { to: "/user/results", label: "Results", icon: BarChart3 },
];

const UserHeader = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout().catch(() => undefined);
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);
  const userMenuItems = [
    { key: "profile", icon: <UserRound size={16} />, label: "My Profile", onClick: () => navigate("/user/profile") },
    { type: "divider" },
    { key: "logout", icon: <LogOut size={16} />, label: "Log Out", onClick: handleLogout, danger: true },
  ];

  const navLinkClass = (active, mobile = false) =>
    `flex items-center gap-2.5 rounded-xl font-semibold no-underline transition-all duration-200 ${mobile ? "px-4 py-3.5 text-sm" : "px-4 py-2.5 text-sm"} ${active ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-100" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`;

  return (
    <header className="sticky top-0 z-[1000] border-b border-slate-200/80 bg-white/90 px-4 shadow-[0_4px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:px-7 lg:px-10">
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between">
        <Link to="/user" className="group flex items-center gap-3 no-underline">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-500/20 transition duration-300 group-hover:-rotate-3 group-hover:scale-105">V</span>
          <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">VestaEdu <span className="text-indigo-600">Academy</span></span>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={navLinkClass(isActive(to))}>
              <Icon size={17} strokeWidth={2.1} />
              <span>{label}</span>
            </Link>
          ))}
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={["click"]}>
            <button type="button" className="ml-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-slate-50">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><UserRound size={17} /></span>
              Account
              <ChevronDown size={14} className="text-slate-400" />
            </button>
          </Dropdown>
        </nav>

        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-sm transition hover:bg-slate-50 md:hidden"
        >
          {mobileMenuOpen ? <X size={20} /> : <AlignJustify size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-xl md:hidden">
          <nav className="mx-auto flex max-w-[1320px] flex-col gap-2" aria-label="Mobile navigation">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMobileMenuOpen(false)} className={navLinkClass(isActive(to), true)}>
                <Icon size={19} />
                {label}
              </Link>
            ))}
            <div className="my-1 h-px bg-slate-100" />
            <button type="button" onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50">
              <LogOut size={19} />
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default UserHeader;
