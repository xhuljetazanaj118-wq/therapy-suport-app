import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Smile, BookOpen, Target, Phone, LogOut, Heart, MessageSquare, UserPlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import SettingsBar from "@/components/layout/SettingsBar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const baseNavKeys = [
  { to: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { to: "/mood", key: "nav.mood", icon: Smile },
  { to: "/journal", key: "nav.journal", icon: BookOpen },
  { to: "/habits", key: "nav.habits", icon: Target },
  { to: "/messages", key: "nav.messages", icon: MessageSquare },
  { to: "/emergency", key: "nav.emergency", icon: Phone },
];

const therapistNavKeys = [
  { to: "/patients/register", key: "nav.registerPatient", icon: UserPlus },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navKeys = user?.role === "therapist"
    ? [baseNavKeys[0], therapistNavKeys[0], baseNavKeys[5], baseNavKeys[4]]
    : baseNavKeys;

  return (
    <div className="flex min-h-screen bg-app text-turquoise">
      <aside className="hidden w-64 flex-col border-r border-app bg-card-theme/90 md:flex">
        <div className="flex items-center justify-between border-b border-app px-4 py-4">
          <div className="flex items-center gap-2">
            <Heart className="size-6 text-teal-600 dark:text-teal-400" />
            <span className="text-sm font-semibold">{t("appName")}</span>
          </div>
        </div>

        <div className="border-b border-app p-3">
          <SettingsBar vertical />
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navKeys.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300"
                    : "text-turquoise-muted hover:bg-teal-50 hover:text-turquoise dark:hover:bg-teal-900/30"
                )
              }
            >
              <Icon className="size-4" />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-app p-4">
          <p className="text-turquoise-muted mb-3 truncate px-2 text-xs">
            {user?.name} · {t(`roles.${user?.role}`)}
          </p>
          <Button
            variant="ghost"
            className="text-turquoise-muted w-full justify-start gap-2 hover:text-turquoise"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            {t("nav.logout")}
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-app px-4 py-3 md:hidden">
          <div className="flex items-center gap-2">
            <Heart className="size-5 text-teal-600" />
            <span className="text-sm font-semibold">{t("appName")}</span>
          </div>
          <div className="flex items-center gap-2">
            <SettingsBar />
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-app px-2 py-2 md:hidden">
          {navKeys.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium",
                  isActive
                    ? "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300"
                    : "text-turquoise-muted"
                )
              }
            >
              <Icon className="size-3.5" />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
