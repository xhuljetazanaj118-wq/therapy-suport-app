import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LogOut, Heart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import SettingsBar from "@/components/layout/SettingsBar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { getNavKeys } from "@/components/layout/navConfig";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const navKeys = getNavKeys(user?.role);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-dvh bg-app text-turquoise">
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

      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="safe-top flex items-center justify-between gap-2 border-b border-app px-3 py-2.5 md:hidden">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Heart className="size-5 shrink-0 text-teal-600" />
              <span className="truncate text-sm font-semibold">{t("appName")}</span>
            </div>
            <p className="text-turquoise-muted truncate text-xs">
              {user?.name} · {t(`roles.${user?.role}`)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <SettingsBar />
            <Button variant="ghost" size="icon" className="size-9" onClick={handleLogout} aria-label={t("nav.logout")}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="main-with-mobile-nav flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </main>

        <MobileBottomNav />
      </div>
    </div>
  );
}
