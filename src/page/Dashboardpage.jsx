import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, TrendingDown, Minus, BookOpen, Target, Smile, User, ChevronRight, UserPlus } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { api } from "@/lib/api";
import { getWeekDates, calculateStreak, formatDate } from "@/lib/storage";
import PatientOverview from "@/components/therapist/PatientOverview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function MoodChart({ moods, weekDates, weekdays }) {
  const moodByDate = Object.fromEntries(moods.map((m) => [m.date, m.score]));
  const data = weekDates.map((date) => ({
    date,
    score: moodByDate[date] ?? null,
    label: weekdays[new Date(date).getDay()],
  }));

  return (
    <div className="flex items-end justify-between gap-2" style={{ height: 160 }}>
      {data.map(({ date, score, label }) => (
        <div key={date} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-turquoise-muted text-xs font-medium">{score !== null ? score : "—"}</span>
          <div className="w-full rounded-t-md bg-teal-100 dark:bg-teal-900/40" style={{ height: 120 }}>
            {score !== null && (
              <div className="w-full rounded-t-md bg-teal-500 transition-all"
                style={{ height: `${(score / 10) * 100}%`, marginTop: `${100 - (score / 10) * 100}%` }} />
            )}
          </div>
          <span className="text-turquoise-muted text-xs">{label}</span>
        </div>
      ))}
    </div>
  );
}

function PatientSummaryCard({ patient, weekDates, t }) {
  const [data, setData] = useState({ moods: [], habits: [] });

  useEffect(() => {
    async function load() {
      const result = await api.getUserData(patient.id);
      if (!result.error) setData(result);
    }
    load();
  }, [patient.id]);

  const weekMoods = data.moods.filter((m) => weekDates.includes(m.date));
  const avgMood = weekMoods.length
    ? (weekMoods.reduce((s, m) => s + m.score, 0) / weekMoods.length).toFixed(1)
    : null;
  const latestMood = data.moods[0];
  const today = new Date().toISOString().split("T")[0];
  const habitsDone = data.habits.filter((h) => h.completions.includes(today)).length;

  return (
    <Link to="/messages">
      <Card className="border-app bg-card-theme/95 text-turquoise transition-shadow hover:shadow-md">
        <CardContent className="flex items-center gap-4 pt-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/50">
            <User className="size-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{patient.name}</p>
            {patient.email && <p className="text-turquoise-muted text-xs">{patient.email}</p>}
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <span className="inline-flex items-center gap-1">
                <Smile className="size-3 text-teal-600" />
                {avgMood ? `${avgMood}/10` : "—"}
              </span>
              <span>{t("therapist.habitsToday")}: {habitsDone}/{data.habits.length}</span>
              {latestMood && (
                <span className="text-teal-600 dark:text-teal-400">
                  {t("therapist.latestMood")}: {latestMood.score}/10
                </span>
              )}
            </div>
          </div>
          <ChevronRight className="text-turquoise-muted size-5 shrink-0" />
        </CardContent>
      </Card>
    </Link>
  );
}

function TherapistDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const weekDates = getWeekDates();
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    async function load() {
      const result = await api.getMyPatients();
      if (!result.error) setPatients(result);
    }
    load();
  }, [user?.id]);
  const previewPatient = patients[0];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-turquoise text-2xl font-bold">{t("therapist.dashboardTitle")}</h1>
          <p className="text-turquoise-muted">{t("therapist.dashboardSubtitle")}</p>
        </div>
        <Link to="/patients/register">
          <Button className="bg-teal-600 text-white hover:bg-teal-500">
            <UserPlus className="size-4" />
            {t("nav.registerPatient")}
          </Button>
        </Link>
      </div>

      <div>
        <h2 className="text-turquoise mb-4 text-lg font-semibold">
          {t("messages.patients")} — {t("therapist.patientsWithData", { count: patients.length })}
        </h2>
        {patients.length === 0 ? (
          <div className="rounded-xl border border-app bg-card-theme p-6 text-center">
            <p className="text-turquoise-muted text-sm">{t("therapist.noPatientsRegistered")}</p>
            <Link to="/patients/register" className="mt-4 inline-block">
              <Button className="bg-teal-600 text-white hover:bg-teal-500">
                <UserPlus className="size-4" />
                {t("nav.registerPatient")}
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {patients.map((patient) => (
              <PatientSummaryCard key={patient.id} patient={patient} weekDates={weekDates} t={t} />
            ))}
          </div>
        )}
      </div>

      {previewPatient && (
        <Card className="border-app bg-card-theme/95 shadow-sm">
          <CardHeader>
            <CardTitle>{t("therapist.patientOverview")}: {previewPatient.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <PatientOverview patientId={previewPatient.id} patientName={previewPatient.name} compact />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function UserDashboard() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const { moods, journals, habits } = useAppData();
  const weekDates = getWeekDates();
  const weekdays = translations[lang].dashboard.weekdays;

  const weekMoods = moods.filter((m) => weekDates.includes(m.date));
  const avgMood = weekMoods.length ? (weekMoods.reduce((s, m) => s + m.score, 0) / weekMoods.length).toFixed(1) : null;

  const prevWeekDates = weekDates.map((d) => { const date = new Date(d); date.setDate(date.getDate() - 7); return date.toISOString().split("T")[0]; });
  const prevWeekMoods = moods.filter((m) => prevWeekDates.includes(m.date));
  const prevAvg = prevWeekMoods.length ? prevWeekMoods.reduce((s, m) => s + m.score, 0) / prevWeekMoods.length : null;

  let trend = "stable";
  if (avgMood && prevAvg) {
    if (Number(avgMood) > prevAvg + 0.5) trend = "up";
    else if (Number(avgMood) < prevAvg - 0.5) trend = "down";
  }

  const today = new Date().toISOString().split("T")[0];
  const completedToday = habits.filter((h) => h.completions.includes(today)).length;
  const totalStreaks = habits.reduce((s, h) => s + calculateStreak(h.completions), 0);
  const weekJournalCount = journals.filter((j) => weekDates.includes(j.createdAt.split("T")[0])).length;

  const stats = [
    { label: t("dashboard.avgMood"), value: avgMood ? `${avgMood}/10` : "—", icon: Smile,
      sub: trend === "up" ? t("dashboard.trendUp") : trend === "down" ? t("dashboard.trendDown") : t("dashboard.trendStable"),
      trendIcon: trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus,
      trendColor: trend === "up" ? "text-teal-600" : trend === "down" ? "text-red-400" : "text-turquoise-muted" },
    { label: t("dashboard.habitsToday"), value: `${completedToday}/${habits.length}`, icon: Target, sub: `${totalStreaks} ${t("dashboard.streakDays")}` },
    { label: t("dashboard.journalWeek"), value: weekJournalCount, icon: BookOpen, sub: `${journals.length} ${t("dashboard.totalEntries")}` },
    { label: t("dashboard.moodWeek"), value: weekMoods.length, icon: Smile, sub: `${moods.length} ${t("dashboard.totalLogs")}` },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-turquoise text-2xl font-bold">{t("dashboard.welcome")}, {user?.name?.split(" ")[0]}</h1>
        <p className="text-turquoise-muted">{t("dashboard.subtitle")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, sub, trendIcon: TrendIcon, trendColor }) => (
          <Card key={label} className="border-app bg-card-theme/95 text-turquoise shadow-sm">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-teal-600 dark:text-teal-400" />
                {TrendIcon && <TrendIcon className={`size-4 ${trendColor}`} />}
              </div>
              <p className="mt-3 text-2xl font-bold">{value}</p>
              <p className="text-turquoise-muted text-xs">{label}</p>
              <p className="text-turquoise-muted mt-1 text-xs">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
        <CardHeader><CardTitle>{t("dashboard.weeklyChart")}</CardTitle></CardHeader>
        <CardContent>
          {moods.length === 0 ? <p className="text-turquoise-muted text-sm">{t("dashboard.noMoodData")}</p>
            : <MoodChart moods={moods} weekDates={weekDates} weekdays={weekdays} />}
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
          <CardHeader><CardTitle>{t("dashboard.habitsTodayTitle")}</CardTitle></CardHeader>
          <CardContent>
            {habits.length === 0 ? <p className="text-turquoise-muted text-sm">{t("dashboard.noHabits")}</p> : (
              <ul className="space-y-2">
                {habits.map((h) => {
                  const done = h.completions.includes(today);
                  return (
                    <li key={h.id} className="flex items-center justify-between text-sm">
                      <span className={done ? "text-teal-600" : "text-turquoise-muted"}>{h.title}</span>
                      <span className={done ? "text-teal-600" : "text-turquoise-muted"}>{done ? t("dashboard.done") : t("dashboard.pending")}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
          <CardHeader><CardTitle>{t("dashboard.recentMood")}</CardTitle></CardHeader>
          <CardContent>
            {moods.length === 0 ? <p className="text-turquoise-muted text-sm">{t("dashboard.noMoodEntries")}</p> : (
              <ul className="space-y-2">
                {moods.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-center justify-between text-sm">
                    <span className="text-turquoise-muted">{formatDate(m.date, lang)}</span>
                    <span className="font-medium text-teal-600 dark:text-teal-400">{m.score}/10</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboardpage() {
  const { user } = useAuth();
  if (user?.role === "therapist") return <TherapistDashboard />;
  return <UserDashboard />;
}
