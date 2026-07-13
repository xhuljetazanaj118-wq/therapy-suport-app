import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/storage";
import { EMOTION_TAGS, EMOTION_TAG_MAP } from "@/lib/i18n";
import NatureHero from "@/components/shared/NatureHero";
import { cn } from "@/lib/utils";

function EmotionBadge({ tag, label, size = "sm" }) {
  const meta = EMOTION_TAG_MAP[tag];
  if (!meta) return <span className="text-xs">{label}</span>;
  const Icon = meta.icon;
  const iconSize = size === "sm" ? "size-3" : "size-3.5";
  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full border border-app bg-teal-50 px-2.5 py-0.5 text-xs font-medium dark:bg-teal-900/40",
      meta.color
    )}>
      <Icon className={iconSize} />
      {label}
    </span>
  );
}

export default function Moodpage() {
  const { moods, addMood } = useAppData();
  const { t, lang } = useLanguage();
  const [score, setScore] = useState(5);
  const [tags, setTags] = useState([]);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  const toggleTag = (tag) => {
    setTags((prev) => prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await addMood({ score, tags, note });
    setScore(5); setTags([]); setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const today = new Date().toISOString().split("T")[0];
  const todayMood = moods.find((m) => m.date === today);

  return (
    <div className="-mx-4 -mt-4 md:-mx-8 md:-mt-8">
      <NatureHero imageOnly />

      <div className="relative z-10 -mt-36 mx-auto max-w-3xl space-y-6 rounded-t-3xl border-t-[5px] border-teal-500 bg-app px-4 py-8 shadow-lg sm:-mt-44 md:-mt-72 md:px-8 lg:-mt-80">
      {todayMood && (
        <div className="rounded-xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm text-teal-700 dark:border-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
          {t("mood.alreadyLogged", { score: todayMood.score })}
        </div>
      )}

      <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="size-5 text-teal-600 dark:text-teal-400" />
            {t("mood.logToday")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium">{t("mood.score")}</label>
                  <span className="text-2xl font-bold text-teal-600 dark:text-teal-400">{score}/10</span>
                </div>
                <p className="text-turquoise-muted mb-3 text-xs">{t(`mood.labels.${score}`)}</p>
                <input type="range" min={1} max={10} value={score} onChange={(e) => setScore(Number(e.target.value))}
                  className="w-full accent-teal-600" />
                <div className="text-turquoise-muted mt-1 flex justify-between text-xs"><span>1</span><span>10</span></div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium">{t("mood.tags")}</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                  {EMOTION_TAGS.map(({ value, icon: Icon, color }) => {
                    const selected = tags.includes(value);
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => toggleTag(value)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-medium transition-all",
                          selected
                            ? "border-teal-500 bg-teal-100 shadow-sm dark:bg-teal-900/50"
                            : "border-app text-turquoise-muted hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                        )}
                      >
                        <Icon className={cn("size-5", selected ? "text-teal-600 dark:text-teal-400" : color)} />
                        <span className={cn("leading-tight", selected && "text-teal-700 dark:text-teal-300")}>
                          {t(`mood.emotions.${value}`)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  {t("mood.note")} <span className="text-turquoise-muted">({t("mood.optional")})</span>
                </label>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)}
                  placeholder={t("mood.notePlaceholder")} className="border-app bg-card-theme text-turquoise" />
              </div>
            <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500">
              {saved ? t("mood.saved") : t("mood.save")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-turquoise mb-4 text-lg font-semibold">{t("mood.recent")}</h2>
        {moods.length === 0 ? (
          <p className="text-turquoise-muted text-sm">{t("mood.noEntries")}</p>
        ) : (
          <div className="space-y-3">
            {moods.slice(0, 10).map((mood) => (
              <Card key={mood.id} className="border-app bg-card-theme/80 text-turquoise shadow-sm">
                <CardContent className="pt-4">
                  <span className="text-xl font-bold text-teal-600 dark:text-teal-400">{mood.score}/10</span>
                  <p className="text-turquoise-muted mt-1 flex items-center gap-1 text-xs">
                    <Calendar className="size-3" />{formatDate(mood.date, lang)}
                  </p>
                  {mood.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {mood.tags.map((tag) => (
                        <EmotionBadge key={tag} tag={tag} label={t(`mood.emotions.${tag}`) || tag} />
                      ))}
                    </div>
                  )}
                  {mood.note && <p className="text-turquoise-muted mt-3 text-sm">{mood.note}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
