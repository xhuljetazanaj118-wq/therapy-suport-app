import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Sparkles, Heart, ArrowLeft, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  MOOD_LEVELS,
  CHECKIN_TAGS,
  TOTAL_CHECKIN_STEPS,
  hasMoodToday,
} from "@/lib/checkin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SettingsBar from "@/components/layout/SettingsBar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { cn } from "@/lib/utils";

function StepPanel({ step, direction, children }) {
  return (
    <div
      key={step}
      className={cn(
        "flex flex-1 flex-col",
        direction === "forward" ? "checkin-step-enter" : "checkin-step-back"
      )}
    >
      {children}
    </div>
  );
}

function ProgressBar({ step, total, t }) {
  const pct = (step / total) * 100;
  return (
    <div className="mb-8 w-full">
      <div className="checkin-muted mb-2 flex items-center justify-between text-xs font-medium tracking-wide uppercase">
        <span>{t("checkin.stepOf", { current: step, total })}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="checkin-progress-track h-2 overflow-hidden rounded-full">
        <div
          className="checkin-progress-fill h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function IntensitySlider({ value, onChange }) {
  const pct = ((value - 1) / 9) * 100;
  return (
    <input
      type="range"
      min={1}
      max={10}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="checkin-slider"
      style={{ "--slider-pct": `${pct}%` }}
    />
  );
}

export default function MoodCheckInpage() {
  const { user } = useAuth();
  const { moods, addMood } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState("forward");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    moodLevel: null,
    intensity: 5,
    tagIds: [],
    note: "",
  });

  const selectedMood = MOOD_LEVELS.find((m) => m.id === form.moodLevel);

  useEffect(() => {
    if (!user) return;
    if (user.role === "therapist") {
      navigate("/dashboard", { replace: true });
      return;
    }
    if (hasMoodToday(moods)) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, moods, navigate]);

  const suggestionKey = (() => {
    if (form.tagIds.includes("stressed")) return "stressed";
    if (form.tagIds.includes("sad")) return "sad";
    if (form.tagIds.includes("happy")) return "good";
    return form.moodLevel || "neutral";
  })();

  const canProceed = () => {
    if (step === 2) return !!form.moodLevel;
    return true;
  };

  const handleMoodSelect = (level) => {
    const found = MOOD_LEVELS.find((m) => m.id === level);
    setForm((prev) => ({
      ...prev,
      moodLevel: level,
      intensity: found?.defaultIntensity ?? 5,
    }));
  };

  const toggleTag = (id) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(id)
        ? prev.tagIds.filter((x) => x !== id)
        : [...prev.tagIds, id],
    }));
  };

  const submitCheckin = async () => {
    if (submitted) return;
    const tagValues = [...new Set(
      form.tagIds.map((id) => CHECKIN_TAGS.find((tag) => tag.id === id)?.value).filter(Boolean)
    )];
    await addMood({
      score: form.intensity,
      tags: tagValues,
      note: form.note.trim(),
      moodLevel: form.moodLevel,
    });
    setSubmitted(true);
    setDirection("forward");
    setStep(7);
  };

  const goNext = () => {
    if (step === 6) {
      submitCheckin();
      return;
    }
    if (step < TOTAL_CHECKIN_STEPS) {
      setDirection("forward");
      setStep((s) => s + 1);
    }
  };

  const goBack = () => {
    if (step > 1 && step < 7) {
      setDirection("back");
      setStep((s) => s - 1);
    }
  };

  return (
    <div className="checkin-bg flex min-h-dvh flex-col">
      <header className="safe-top flex items-center justify-between px-4 py-4 md:px-8">
        <div className="flex items-center gap-2">
          <Heart className="size-6" style={{ color: "var(--checkin-accent)" }} />
          <span className="checkin-heading text-sm font-semibold">{t("appName")}</span>
        </div>
        <SettingsBar />
      </header>

      <main className="main-with-mobile-nav mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-6 md:px-6 md:pb-10">
        {step < 7 && <ProgressBar step={step} total={TOTAL_CHECKIN_STEPS} t={t} />}

        <div className="checkin-card flex min-h-[24rem] flex-1 flex-col rounded-3xl border p-5 backdrop-blur-sm sm:min-h-[28rem] md:min-h-[34rem] md:p-8">
          {step === 1 && (
            <StepPanel step={1} direction={direction}>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="checkin-icon-wrap mb-6 flex size-20 items-center justify-center rounded-full">
                  <Sparkles className="size-10" style={{ color: "var(--checkin-accent)" }} />
                </div>
                <h1 className="checkin-heading mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  {t("checkin.welcomeTitle")}
                </h1>
                <p className="checkin-muted max-w-sm text-base leading-relaxed md:text-lg">
                  {t("checkin.welcomeSubtitle")}
                </p>
              </div>
              <Button
                size="lg"
                className="checkin-btn mt-8 h-14 w-full rounded-2xl text-base font-semibold text-white shadow-lg"
                style={{ boxShadow: "0 8px 24px var(--checkin-shadow)" }}
                onClick={goNext}
              >
                {t("checkin.start")}
                <ArrowRight className="ml-2 size-5" />
              </Button>
            </StepPanel>
          )}

          {step === 2 && (
            <StepPanel step={2} direction={direction}>
              <h2 className="checkin-heading mb-6 text-center text-2xl font-bold md:mb-8">
                {t("checkin.moodQuestion")}
              </h2>
              <div className="flex flex-1 flex-col gap-3">
                {MOOD_LEVELS.map(({ id, emoji }) => {
                  const selected = form.moodLevel === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleMoodSelect(id)}
                      className={cn(
                        "flex items-center gap-4 rounded-2xl border-2 px-5 py-4 transition-all duration-200 sm:py-5",
                        selected
                          ? "checkin-mood-selected scale-[1.02] shadow-md"
                          : "checkin-mood-default hover:opacity-90"
                      )}
                    >
                      <span className="text-4xl sm:text-5xl">{emoji}</span>
                      <span className={cn(
                        "checkin-heading text-left text-base font-semibold sm:text-lg",
                        !selected && "opacity-70"
                      )}>
                        {t(`checkin.levels.${id}`)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <NavButtons step={step} t={t} onBack={goBack} onNext={goNext} canProceed={canProceed()} />
            </StepPanel>
          )}

          {step === 3 && (
            <StepPanel step={3} direction={direction}>
              <h2 className="checkin-heading mb-4 text-center text-2xl font-bold">
                {t("checkin.intensityQuestion")}
              </h2>
              {selectedMood && (
                <p className="checkin-muted mb-6 text-center text-sm">
                  {selectedMood.emoji} {t(`checkin.levels.${selectedMood.id}`)}
                </p>
              )}
              <div className="flex flex-1 flex-col items-center justify-center px-2">
                <span
                  className="checkin-heading mb-8 text-7xl font-bold tabular-nums"
                  style={{ color: "var(--checkin-accent)" }}
                >
                  {form.intensity}
                </span>
                <span className="checkin-muted -mt-6 mb-8 text-sm">/ 10</span>
                <IntensitySlider
                  value={form.intensity}
                  onChange={(intensity) => setForm((prev) => ({ ...prev, intensity }))}
                />
                <div className="checkin-muted mt-3 flex w-full justify-between text-xs font-medium">
                  <span>1</span>
                  <span>10</span>
                </div>
                <p className="checkin-muted mt-6 text-center text-sm">
                  {t(`mood.labels.${form.intensity}`)}
                </p>
              </div>
              <NavButtons step={step} t={t} onBack={goBack} onNext={goNext} canProceed />
            </StepPanel>
          )}

          {step === 4 && (
            <StepPanel step={4} direction={direction}>
              <h2 className="checkin-heading mb-2 text-center text-2xl font-bold">
                {t("checkin.tagsQuestion")}
              </h2>
              <p className="checkin-muted mb-6 text-center text-sm">{t("mood.optional")}</p>
              <div className="flex flex-1 flex-wrap content-start justify-center gap-2.5">
                {CHECKIN_TAGS.map(({ id }) => {
                  const selected = form.tagIds.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleTag(id)}
                      className={cn(
                        "rounded-full border-2 px-5 py-3 text-sm font-medium transition-all duration-200",
                        selected
                          ? "checkin-tag-selected text-white shadow-md"
                          : "checkin-tag-default hover:opacity-90"
                      )}
                    >
                      {t(`checkin.tags.${id}`)}
                    </button>
                  );
                })}
              </div>
              <NavButtons step={step} t={t} onBack={goBack} onNext={goNext} canProceed />
            </StepPanel>
          )}

          {step === 5 && (
            <StepPanel step={5} direction={direction}>
              <h2 className="checkin-heading mb-2 text-center text-2xl font-bold">
                {t("checkin.journalQuestion")}
              </h2>
              <p className="checkin-muted mb-6 text-center text-sm">({t("mood.optional")})</p>
              <Textarea
                value={form.note}
                onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                placeholder={t("checkin.journalPlaceholder")}
                className="checkin-input min-h-44 flex-1 resize-none rounded-2xl text-base"
              />
              <NavButtons step={step} t={t} onBack={goBack} onNext={goNext} canProceed />
            </StepPanel>
          )}

          {step === 6 && (
            <StepPanel step={6} direction={direction}>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="checkin-icon-wrap mb-6 flex size-16 items-center justify-center rounded-full">
                  <Heart className="size-8" style={{ color: "var(--checkin-accent)" }} />
                </div>
                <h2 className="checkin-heading mb-4 text-xl font-bold md:text-2xl">
                  {t("checkin.suggestionTitle")}
                </h2>
                <p className="checkin-suggestion-box max-w-sm rounded-2xl border px-6 py-5 text-base leading-relaxed md:text-lg">
                  {t(`checkin.suggestions.${suggestionKey}`)}
                </p>
              </div>
              <NavButtons
                step={step}
                t={t}
                onBack={goBack}
                onNext={goNext}
                canProceed
                nextLabel={t("checkin.next")}
              />
            </StepPanel>
          )}

          {step === 7 && (
            <StepPanel step={7} direction={direction}>
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <div className="checkin-success checkin-icon-wrap mb-6 flex size-24 items-center justify-center rounded-full">
                  <CheckCircle2 className="size-14" style={{ color: "var(--checkin-accent)" }} />
                </div>
                <h2 className="checkin-heading mb-3 text-2xl font-bold md:text-3xl">
                  {t("checkin.completeTitle")}
                </h2>
                <p className="checkin-muted max-w-xs text-base">
                  {t("checkin.completeSubtitle")}
                </p>
              </div>
              <Button
                size="lg"
                className="checkin-btn mt-8 h-14 w-full rounded-2xl text-base font-semibold text-white"
                style={{ boxShadow: "0 8px 24px var(--checkin-shadow)" }}
                onClick={() => navigate("/dashboard")}
              >
                {t("checkin.goDashboard")}
                <ArrowRight className="ml-2 size-5" />
              </Button>
            </StepPanel>
          )}
        </div>
      </main>
      <MobileBottomNav />
    </div>
  );
}

function NavButtons({ step, t, onBack, onNext, canProceed, nextLabel }) {
  return (
    <div className="mt-8 flex gap-3">
      {step > 1 && (
        <Button
          type="button"
          variant="outline"
          className="checkin-btn-outline h-12 flex-1 rounded-2xl"
          onClick={onBack}
        >
          <ArrowLeft className="mr-1 size-4" />
          {t("checkin.back")}
        </Button>
      )}
      <Button
        type="button"
        disabled={!canProceed}
        className="checkin-btn h-12 flex-1 rounded-2xl text-base font-semibold text-white disabled:opacity-40"
        onClick={onNext}
      >
        {nextLabel || t("checkin.next")}
        <ArrowRight className="ml-1 size-4" />
      </Button>
    </div>
  );
}
