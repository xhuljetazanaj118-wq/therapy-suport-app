import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SettingsBar({ className, vertical = false }) {
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <div className={cn("flex gap-2", vertical ? "flex-col" : "flex-row items-center", className)}>
      <div className="flex items-center gap-1 rounded-lg border border-app bg-card p-1">
        <Languages className="mx-1 size-3.5 text-turquoise-muted" />
        {["sq", "en"].map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-medium uppercase transition-colors",
              lang === l ? "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300" : "text-turquoise-muted hover:text-turquoise"
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 rounded-lg border border-app bg-card p-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-7", theme === "light" && "bg-teal-100 text-teal-700 dark:bg-teal-900/50")}
          onClick={() => setTheme("light")}
          title={t("themeLight")}
        >
          <Sun className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-7", theme === "dark" && "bg-teal-100 text-teal-700 dark:bg-teal-900/50")}
          onClick={() => setTheme("dark")}
          title={t("themeDark")}
        >
          <Moon className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
