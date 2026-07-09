import { useState, useEffect, useRef } from "react";
import { Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";

const PHASES = [
  { name: "inhale", duration: 4 },
  { name: "hold", duration: 7 },
  { name: "exhale", duration: 8 },
];

export default function BreathingExercise() {
  const { t } = useLanguage();
  const [active, setActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [count, setCount] = useState(4);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    intervalRef.current = setInterval(() => {
      setCount((c) => {
        if (c > 1) return c - 1;
        setPhaseIndex((i) => (i + 1) % PHASES.length);
        return PHASES[(phaseIndex + 1) % PHASES.length].duration;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [active]);

  useEffect(() => {
    if (active) setCount(PHASES[phaseIndex].duration);
  }, [phaseIndex, active]);

  const phase = PHASES[phaseIndex].name;

  return (
    <div className="text-center">
      {active ? (
        <div className="space-y-4">
          <div className="mx-auto flex size-32 items-center justify-center rounded-full border-4 border-teal-300 bg-teal-50 dark:border-teal-700 dark:bg-teal-900/40">
            <div>
              <p className="text-lg font-semibold text-teal-600 dark:text-teal-400">{t(`emergency.phases.${phase}`)}</p>
              <p className="text-turquoise text-3xl font-bold">{count}</p>
            </div>
          </div>
          <p className="text-turquoise-muted text-sm">{t("emergency.breathingDesc")}</p>
          <Button variant="outline" onClick={() => { setActive(false); clearInterval(intervalRef.current); }} className="border-app text-turquoise">
            {t("emergency.breathingStop")}
          </Button>
        </div>
      ) : (
        <Button onClick={() => { setPhaseIndex(0); setCount(4); setActive(true); }} className="bg-teal-600 text-white hover:bg-teal-500">
          <Wind className="size-4" />{t("emergency.breathingStart")}
        </Button>
      )}
    </div>
  );
}
