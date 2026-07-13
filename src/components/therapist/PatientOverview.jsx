import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Minus, Smile, BookOpen, Target } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { api } from "@/lib/api";
import { getWeekDates, calculateStreak, formatDate } from "@/lib/storage";
import { translations } from "@/lib/translations";
import { EMOTION_TAG_MAP } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function MiniMoodChart({ moods, weekDates, weekdays }) {
  const moodByDate = Object.fromEntries(moods.map((m) => [m.date, m.score]));
  return (
    <div className="flex items-end justify-between gap-1.5" style={{ height: 100 }}>
      {weekDates.map((date) => {
        const score = moodByDate[date] ?? null;
        const label = weekdays[new Date(date).getDay()];
        return (
          <div key={date} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-turquoise-muted text-[10px]">{score ?? "—"}</span>
            <div className="w-full rounded-t bg-teal-100 dark:bg-teal-900/40" style={{ height: 72 }}>
              {score !== null && (
                <div
                  className="w-full rounded-t bg-teal-500"
                  style={{ height: `${(score / 10) * 100}%`, marginTop: `${100 - (score / 10) * 100}%` }}
                />
              )}
            </div>
            <span className="text-turquoise-muted text-[10px]">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function PatientOverview({ patientId, patientName, compact = false }) {
  const { t, lang } = useLanguage();
  const [data, setData] = useState({ moods: [], journals: [], habits: [] });
  const [loading, setLoading] = useState(false);
  const { moods, journals, habits } = data;
  const weekDates = getWeekDates();
  const weekdays = translations[lang].dashboard.weekdays;
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function load() {
      if (!patientId) {
        setData({ moods: [], journals: [], habits: [] });
        return;
      }
      setLoading(true);
      const result = await api.getUserData(patientId);
      if (!result.error) {
        setData({
          moods: result.moods || [],
          journals: result.journals || [],
          habits: result.habits || [],
        });
      }
      setLoading(false);
    }
    load();
  }, [patientId]);

  const weekMoods = moods.filter((m) => weekDates.includes(m.date));
  const avgMood = weekMoods.length
    ? (weekMoods.reduce((s, m) => s + m.score, 0) / weekMoods.length).toFixed(1)
    : null;

  const prevWeekDates = weekDates.map((d) => {
    const date = new Date(d);
    date.setDate(date.getDate() - 7);
    return date.toISOString().split("T")[0];
  });
  const prevWeekMoods = moods.filter((m) => prevWeekDates.includes(m.date));
  const prevAvg = prevWeekMoods.length
    ? prevWeekMoods.reduce((s, m) => s + m.score, 0) / prevWeekMoods.length
    : null;

  let trend = "stable";
  if (avgMood && prevAvg) {
    if (Number(avgMood) > prevAvg + 0.5) trend = "up";
    else if (Number(avgMood) < prevAvg - 0.5) trend = "down";
  }

  const completedToday = habits.filter((h) => h.completions.includes(today)).length;
  const weekJournalCount = journals.filter((j) => weekDates.includes(j.createdAt.split("T")[0])).length;
  const latestMood = moods[0];

  const stats = [
    {
      label: t("therapist.avgMood"),
      value: avgMood ? `${avgMood}/10` : "—",
      icon: Smile,
      trend,
    },
    {
      label: t("therapist.habitsToday"),
      value: `${completedToday}/${habits.length}`,
      icon: Target,
    },
    {
      label: t("therapist.journalWeek"),
      value: weekJournalCount,
      icon: BookOpen,
    },
  ];

  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor =
    trend === "up" ? "text-teal-600" : trend === "down" ? "text-red-400" : "text-turquoise-muted";

  if (!patientId) {
    return (
      <p className="text-turquoise-muted p-6 text-center text-sm">{t("therapist.selectPatientOverview")}</p>
    );
  }

  if (loading) {
    return (
      <p className="text-turquoise-muted p-6 text-center text-sm">{t("common.loading")}</p>
    );
  }

  const hasData = moods.length > 0 || journals.length > 0 || habits.length > 0;

  return (
    <div className={cn("space-y-4", compact ? "p-4" : "")}>
      {!compact && (
        <div>
          <h2 className="text-turquoise text-lg font-semibold">
            {t("therapist.patientOverview")}: {patientName}
          </h2>
          <p className="text-turquoise-muted text-sm">{t("therapist.overviewSubtitle")}</p>
        </div>
      )}

      {!hasData ? (
        <p className="text-turquoise-muted rounded-xl border border-app bg-card-theme p-4 text-sm">
          {t("therapist.noPatientData")}
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map(({ label, value, icon: Icon, trend: statTrend }) => (
              <div key={label} className="rounded-xl border border-app bg-card-theme p-3">
                <div className="flex items-center justify-between">
                  <Icon className="size-4 text-teal-600 dark:text-teal-400" />
                  {statTrend && <TrendIcon className={cn("size-3.5", trendColor)} />}
                </div>
                <p className="mt-2 text-xl font-bold">{value}</p>
                <p className="text-turquoise-muted text-xs">{label}</p>
                {statTrend && (
                  <p className={cn("mt-1 text-[10px]", trendColor)}>
                    {t(`dashboard.trend${statTrend === "up" ? "Up" : statTrend === "down" ? "Down" : "Stable"}`)}
                  </p>
                )}
              </div>
            ))}
          </div>

          {moods.length > 0 && (
            <Card className="border-app bg-card-theme/80 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t("therapist.weeklyMood")}</CardTitle>
              </CardHeader>
              <CardContent>
                <MiniMoodChart moods={moods} weekDates={weekDates} weekdays={weekdays} />
              </CardContent>
            </Card>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            <Card className="border-app bg-card-theme/80 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t("therapist.recentMoods")}</CardTitle>
              </CardHeader>
              <CardContent>
                {moods.length === 0 ? (
                  <p className="text-turquoise-muted text-sm">{t("dashboard.noMoodEntries")}</p>
                ) : (
                  <ul className="space-y-2">
                    {moods.slice(0, 5).map((m) => (
                      <li key={m.id} className="rounded-lg border border-app p-2.5 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-turquoise-muted text-xs">{formatDate(m.date, lang)}</span>
                          <span className="font-bold text-teal-600 dark:text-teal-400">{m.score}/10</span>
                        </div>
                        {m.tags?.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {m.tags.map((tag) => {
                              const meta = EMOTION_TAG_MAP[tag];
                              const Icon = meta?.icon;
                              return (
                                <span
                                  key={tag}
                                  className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-1.5 py-0.5 text-[10px] dark:bg-teal-900/40"
                                >
                                  {Icon && <Icon className="size-2.5" />}
                                  {t(`mood.emotions.${tag}`) || tag}
                                </span>
                              );
                            })}
                          </div>
                        )}
                        {m.note && (
                          <p className="text-turquoise-muted mt-1 text-xs italic">"{m.note}"</p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card className="border-app bg-card-theme/80 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t("therapist.habitsAndJournal")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-turquoise-muted mb-2 text-xs font-medium">{t("dashboard.habitsTodayTitle")}</p>
                  {habits.length === 0 ? (
                    <p className="text-turquoise-muted text-sm">{t("dashboard.noHabits")}</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {habits.map((h) => {
                        const done = h.completions.includes(today);
                        const streak = calculateStreak(h.completions);
                        return (
                          <li key={h.id} className="flex items-center justify-between text-sm">
                            <span className={done ? "text-teal-600" : "text-turquoise-muted"}>{h.title}</span>
                            <span className="text-turquoise-muted text-xs">
                              {done ? t("dashboard.done") : t("dashboard.pending")}
                              {streak > 0 && ` · ${streak}d`}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="text-turquoise-muted mb-2 text-xs font-medium">{t("therapist.recentJournals")}</p>
                  {journals.length === 0 ? (
                    <p className="text-turquoise-muted text-sm">{t("journal.noEntries")}</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {journals.slice(0, 3).map((j) => (
                        <li key={j.id} className="rounded-lg border border-app p-2 text-sm">
                          <p className="font-medium">{j.title}</p>
                          <p className="text-turquoise-muted mt-0.5 line-clamp-2 text-xs">{j.content}</p>
                          <p className="text-turquoise-muted mt-1 text-[10px]">
                            {formatDate(j.createdAt.split("T")[0], lang)}
                            {j.mood != null && ` · ${j.mood}/10`}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {latestMood && (
            <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm dark:border-teal-800 dark:bg-teal-900/30">
              <span className="font-medium text-teal-700 dark:text-teal-300">
                {t("therapist.latestMood")}: {latestMood.score}/10
              </span>
              {latestMood.note && (
                <span className="text-turquoise-muted"> — {latestMood.note}</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
