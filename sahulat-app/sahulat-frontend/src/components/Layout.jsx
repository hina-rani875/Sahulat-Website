import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import api from "../api/client.js";
import usePolling from "../hooks/usePolling.js";
import Icon from "./Icon.jsx";
import { navFor } from "../utils/roles.js";
import { initials } from "../utils/services.js";

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-lg font-bold text-accent dark:text-onprimary">S</span>
      <span className="font-display text-xl font-semibold">Sahulat</span>
    </Link>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  usePolling(async () => {
    try {
      const { data } = await api.get("/notifications/unread-count");
      setUnread(data.count);
    } catch {
      // handled by the API interceptor
    }
  }, 10000, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = navFor(user.role);
  const itemClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition duration-200 ${
      isActive ? "bg-primary text-onprimary shadow-soft" : "text-muted hover:bg-sunk hover:text-ink"
    }`;

  const bell = (
    <NavLink
      to="/notifications"
      aria-label="Notifications"
      className={({ isActive }) =>
        `relative grid h-10 w-10 place-items-center rounded-full border border-line bg-surface transition hover:border-primary ${isActive ? "text-primary" : "text-ink"}`
      }
    >
      <Icon name="bell" className="h-[18px] w-[18px]" />
      {unread > 0 && (
        <span className="animate-ping-soft absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-[#2a1c06]">
          {unread}
        </span>
      )}
    </NavLink>
  );

  const themeBtn = (
    <button
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-primary hover:text-primary"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen flex-col border-r border-line bg-surface/80 p-5 backdrop-blur lg:flex">
        <Logo />
        <p className="kicker mb-2 mt-9 px-3.5">Menu</p>
        <nav className="flex flex-col gap-1">
          {links.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === "/bookings" || to === "/admin"} className={itemClass}>
              <Icon name={icon} className="h-[18px] w-[18px]" />
              {label}
            </NavLink>
          ))}
          <NavLink to="/notifications" className={itemClass}>
            <Icon name="bell" className="h-[18px] w-[18px]" />
            Notifications
            {unread > 0 && (
              <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-[#2a1c06]">
                {unread}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-bg p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tint text-sm font-bold text-primary">
              {initials(user.name)}
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="text-xs capitalize text-muted">{user.role}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={toggle} className="btn-ghost flex-1 whitespace-nowrap px-3 py-2">
              <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button onClick={handleLogout} className="btn-ghost flex-1 whitespace-nowrap px-3 py-2 hover:!border-red-400 hover:!text-red-500">
              <Icon name="logout" className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Mobile top bar */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            {themeBtn}
            {bell}
            <button
              onClick={handleLogout}
              aria-label="Log out"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-red-400 hover:text-red-500"
            >
              <Icon name="logout" className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <main className="print-full mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-10">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="no-print fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-2xl border border-line bg-surface/95 p-1.5 shadow-lift backdrop-blur lg:hidden">
          {links.map(([to, label, icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/bookings" || to === "/admin"}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[11px] font-medium transition ${
                  isActive ? "bg-primary text-onprimary" : "text-muted"
                }`
              }
            >
              <Icon name={icon} className="h-5 w-5" />
              <span className="max-w-full truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
