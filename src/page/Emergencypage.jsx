import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Wind, Anchor, Heart, ExternalLink, ChevronDown, ChevronUp, MessageSquare, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useMessages } from "@/context/MessagesContext";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { cn } from "@/lib/utils";
import SettingsBar from "@/components/layout/SettingsBar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import BreathingExercise from "@/components/emergency/BreathingExercise";

function CollapsibleSection({ title, icon: Icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="border-app bg-card-theme/95 text-turquoise shadow-sm">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Icon className="size-5 text-teal-600 dark:text-teal-400" />
          <span className="font-semibold">{title}</span>
        </div>
        {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
      </button>
      {open && <CardContent className="border-t border-app pt-4">{children}</CardContent>}
    </Card>
  );
}

export default function Emergencypage() {
  const { user } = useAuth();
  const { sendMessage } = useMessages();
  const { t, lang } = useLanguage();
  const hotlines = translations[lang].emergency.hotlineList;
  const groundingSteps = translations[lang].emergency.groundingSteps;
  const exercises = translations[lang].emergency.exercises;
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !user) return;
    await sendMessage(message);
    setMessage("");
    setSent(true);
    setTimeout(() => setSent(false), 2500);
  };

  const backTo = user?.role === "user" ? "/mood" : "/";

  return (
    <div className="min-h-dvh bg-app">
      <div className={cn("mx-auto max-w-3xl space-y-6 px-4 py-4", user && "main-with-mobile-nav")}>
        <div className="flex items-center justify-between gap-3">
          {(!user || user.role === "user") && (
            <Link to={backTo}>
              <Button
                variant="outline"
                size="icon"
                className="size-10 border-app text-turquoise"
                aria-label={t("emergency.backHome")}
              >
                <ArrowLeft className="size-5" />
              </Button>
            </Link>
          )}
          <div className="ml-auto">
            <SettingsBar />
          </div>
        </div>

        <div className="rounded-2xl border border-red-300 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
          <Heart className="mx-auto mb-3 size-8 text-red-500" />
          <h1 className="text-turquoise text-2xl font-bold">{t("emergency.title")}</h1>
          <p className="text-turquoise-muted mt-2">{t("emergency.subtitle")}</p>
        </div>

        <CollapsibleSection title={t("emergency.hotlines")} icon={Phone} defaultOpen>
          <div className="space-y-4">
            {hotlines.map((line) => (
              <div key={line.name} className="rounded-xl border border-app bg-card-theme p-4">
                <h3 className="text-turquoise font-semibold">{line.name}</h3>
                <p className="mt-1 text-xl font-bold text-teal-600 dark:text-teal-400">{line.number}</p>
                <p className="text-turquoise-muted mt-1 text-sm">{line.desc}</p>
                <a
                  href="https://www.who.int"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm text-teal-600 hover:underline dark:text-teal-400"
                >
                  {t("emergency.learnMore")} <ExternalLink className="size-3" />
                </a>
              </div>
            ))}
            <div className="rounded-xl border border-app bg-card-theme p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="size-5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-turquoise font-semibold">{t("emergency.writeTherapist.title")}</h3>
              </div>
              <p className="text-turquoise-muted mt-2 text-sm">{t("emergency.writeTherapist.desc")}</p>
              {user ? (
                <form onSubmit={handleSendMessage} className="mt-4 space-y-3">
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("emergency.writeTherapist.placeholder")}
                    className="border-app bg-card-theme text-turquoise min-h-28"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" className="bg-teal-600 text-white hover:bg-teal-500">
                      {sent ? t("emergency.writeTherapist.sent") : t("emergency.writeTherapist.send")}
                    </Button>
                    <Link to="/messages">
                      <Button type="button" variant="outline" className="border-app text-turquoise">
                        {t("emergency.writeTherapist.openChat")}
                      </Button>
                    </Link>
                  </div>
                </form>
              ) : (
                <div className="mt-4 space-y-3">
                  <p className="text-turquoise-muted text-sm">{t("emergency.writeTherapist.loginRequired")}</p>
                  <Link to="/login">
                    <Button className="bg-teal-600 text-white hover:bg-teal-500">
                      {t("emergency.writeTherapist.login")}
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title={t("emergency.breathing")} icon={Wind} defaultOpen>
          <BreathingExercise />
        </CollapsibleSection>

        <CollapsibleSection title={t("emergency.grounding")} icon={Anchor}>
          <p className="text-turquoise-muted mb-4 text-sm">{t("emergency.groundingIntro")}</p>
          <ol className="space-y-3">
            {groundingSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                  {5 - i}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </CollapsibleSection>

        <CollapsibleSection title={t("emergency.calming")} icon={Heart}>
          <ul className="space-y-4 text-sm text-turquoise-muted">
            {["pmr", "box", "safe"].map((key) => (
              <li key={key} className="rounded-lg border border-app p-4">
                <strong className="text-turquoise">{exercises[key].title}</strong>
                <p className="mt-1">{exercises[key].desc}</p>
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      </div>

      <MobileBottomNav />
    </div>
  );
}
