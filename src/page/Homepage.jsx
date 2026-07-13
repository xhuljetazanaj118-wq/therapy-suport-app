import { Link } from "react-router-dom";
import { Heart, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import SettingsBar from "@/components/layout/SettingsBar";
import NatureHero from "@/components/shared/NatureHero";
import natyreImg from "@/assets/img/natyre.jpg";

export default function Homepage() {
  const { t } = useLanguage();

  const features = [
    { icon: Shield, title: t("home.feature1Title"), desc: t("home.feature1Desc") },
    { icon: Heart, title: t("home.feature2Title"), desc: t("home.feature2Desc") },
    { icon: Sparkles, title: t("home.feature3Title"), desc: t("home.feature3Desc") },
  ];

  return (
    <div className="min-h-screen bg-app">
      <section className="relative min-h-dvh w-full overflow-hidden md:h-screen">
        <img
          src={natyreImg}
          alt={t("home.natureAlt")}
          className="nature-photo absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />

        <header className="safe-top relative z-10 mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6">
          <div className="flex items-center gap-2">
            <Heart className="size-8 fill-red-500 text-red-500 sm:size-10" />
            <span className="text-lg font-bold text-black dark:text-teal-50 sm:text-xl">{t("appName")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <SettingsBar />
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-neutral-600 hover:text-black dark:text-teal-200 dark:hover:text-white sm:size-default">
                {t("home.login")}
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="btn-brand sm:size-default">
                {t("home.register")}
              </Button>
            </Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-8rem)] max-w-6xl flex-col items-center justify-center px-4 py-8 text-center sm:px-6 md:min-h-[calc(100vh-5rem)]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/80 px-4 py-1.5 text-sm text-stone-700 backdrop-blur-sm dark:border-teal-700 dark:bg-teal-900/50 dark:text-teal-100">
            <Sparkles className="size-4" />
            {t("home.badge")}
          </div>
          <h1 className="mb-6 text-3xl font-bold tracking-tight text-black dark:text-teal-50 sm:text-4xl md:text-6xl">
            {t("home.title1")}
            {t("home.title2") && (
              <>
                <br />
                <span className="text-black dark:text-teal-50">{t("home.title2")}</span>
              </>
            )}
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg font-semibold leading-relaxed text-black dark:text-teal-100 sm:text-xl md:text-2xl">
            {t("home.subtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="btn-brand">
                {t("home.cta")}
              </Button>
            </Link>
            <Link to="/emergency">
              <Button size="lg" variant="outline" className="border-stone-300 bg-white/80 text-neutral-700 hover:bg-white dark:border-teal-600 dark:bg-teal-900/40 dark:text-teal-100 dark:hover:bg-teal-900/60">
                {t("home.emergency")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-20 md:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-teal-800 dark:bg-teal-900/40">
            <Icon className="mb-4 size-8 text-neutral-700 dark:text-teal-300" />
            <h3 className="mb-2 text-lg font-semibold text-black dark:text-teal-50">{title}</h3>
            <p className="text-sm text-neutral-600 dark:text-teal-200/80">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
