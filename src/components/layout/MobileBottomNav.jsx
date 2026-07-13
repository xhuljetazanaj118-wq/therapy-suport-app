import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getNavKeys } from "@/components/layout/navConfig";
import { cn } from "@/lib/utils";

function isNavActive(pathname, to) {
  if (to === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function MobileBottomNav() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { pathname } = useLocation();

  if (!user) return null;

  const navKeys = getNavKeys(user.role);

  return (
    <nav className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-app bg-card-theme/95 backdrop-blur-md md:hidden">
      <div className="flex items-stretch justify-around gap-0.5 px-1 pt-1">
        {navKeys.map(({ to, key, icon: Icon }) => {
          const active = isNavActive(pathname, to);
          return (
            <Link
              key={to}
              to={to}
              aria-label={t(key)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-[10px] font-medium leading-tight transition-colors",
                active ? "text-teal-700 dark:text-teal-300" : "text-turquoise-muted"
              )}
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl transition-colors",
                  active && "bg-teal-100 dark:bg-teal-900/50"
                )}
              >
                <Icon className="size-5 shrink-0" />
              </span>
              <span className="max-w-full truncate px-0.5">{t(key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
