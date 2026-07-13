import { useState } from "react";
import { Plus, Wind, Brain, Moon, Droplets, Flame, Trash2, Check } from "lucide-react";
import { useAppData } from "@/context/AppDataContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateStreak } from "@/lib/storage";
import { HABIT_TYPE_VALUES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const HABIT_META = {
  breathing: { icon: Wind, color: "text-teal-600" },
  meditation: { icon: Brain, color: "text-violet-600" },
  sleep: { icon: Moon, color: "text-amber-600" },
  hydration: { icon: Droplets, color: "text-lime-600" },
};

export default function Habitspage() {
  const { habits, addHabit, toggleHabitComplete, deleteHabit } = useAppData();
  const { t } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("breathing");
  const [description, setDescription] = useState("");
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addHabit({ title: title.trim(), type, description: description.trim() });
    setTitle(""); setDescription(""); setType("breathing"); setShowForm(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-turquoise text-2xl font-bold">{t("habits.title")}</h1>
          <p className="text-turquoise-muted">{t("habits.subtitle")}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-teal-600 text-white hover:bg-teal-500">
          <Plus className="size-4" />{t("habits.add")}
        </Button>
      </div>
      {showForm && (
        <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
          <CardHeader><CardTitle>{t("habits.create")}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("habits.namePlaceholder")}
                className="border-app bg-card-theme text-turquoise" />
              <div className="grid grid-cols-2 gap-2">
                {HABIT_TYPE_VALUES.map((value) => {
                  const { icon: Icon, color } = HABIT_META[value];
                  return (
                    <button key={value} type="button" onClick={() => setType(value)}
                      className={cn("flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                        type === value ? "border-teal-500 bg-teal-50 dark:bg-teal-900/40" : "border-app hover:border-teal-300")}>
                      <Icon className={cn("size-4", color)} />{t(`habits.types.${value}`)}
                    </button>
                  );
                })}
              </div>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t("habits.descPlaceholder")}
                className="border-app bg-card-theme text-turquoise" />
              <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500">{t("habits.createBtn")}</Button>
            </form>
          </CardContent>
        </Card>
      )}
      {habits.length === 0 ? (
        <p className="text-turquoise-muted text-center text-sm">{t("habits.noHabits")}</p>
      ) : (
        <div className="space-y-4">
          {habits.map((habit) => {
            const meta = HABIT_META[habit.type] || HABIT_META.breathing;
            const Icon = meta.icon;
            const streak = calculateStreak(habit.completions);
            const doneToday = habit.completions.includes(today);
            return (
              <Card key={habit.id} className="border-app bg-card-theme/80 text-turquoise shadow-sm">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-4">
                    <button type="button" onClick={() => toggleHabitComplete(habit.id)}
                      className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                        doneToday ? "border-teal-500 bg-teal-500 text-white" : "border-app hover:border-teal-500")}>
                      {doneToday && <Check className="size-4" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Icon className={cn("size-4", meta.color)} />
                        <h3 className="font-semibold">{habit.title}</h3>
                      </div>
                      <p className="text-turquoise-muted mt-0.5 text-xs">{t(`habits.types.${habit.type}`)}</p>
                      {habit.description && <p className="text-turquoise-muted mt-2 text-sm">{habit.description}</p>}
                      <div className="text-turquoise-muted mt-3 flex items-center gap-4 text-xs">
                        <span className="flex items-center gap-1 text-amber-600"><Flame className="size-3.5" />{streak} {t("habits.streak")}</span>
                        <span>{habit.completions.length} {t("habits.completions")}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteHabit(habit.id)} className="text-red-500"><Trash2 className="size-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
