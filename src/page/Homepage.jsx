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
      <section className="relative h-screen w-full overflow-hidden">
        <img
          src={natyreImg}
          alt={t("home.natureAlt")}
          className="nature-photo absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />

        <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-2">
            <Heart className="size-7 text-teal-600 dark:text-teal-400" />
            <span className="text-turquoise text-xl font-bold">{t("appName")}</span>
          </div>
          <div className="flex items-center gap-3">
            <SettingsBar />
            <Link to="/login">
              <Button variant="ghost" className="text-turquoise-muted hover:text-turquoise">
                {t("home.login")}
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-teal-600 text-white hover:bg-teal-500">
                {t("home.register")}
              </Button>
            </Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto flex h-[calc(100vh-5rem)] max-w-6xl flex-col items-center justify-center px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-4 py-1.5 text-sm text-teal-700 dark:border-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            <Sparkles className="size-4" />
            {t("home.badge")}
          </div>
          <h1 className="text-turquoise mb-6 text-4xl font-bold tracking-tight md:text-6xl">
            {t("home.title1")}
            <br />
            <span className="text-teal-600 dark:text-teal-400">{t("home.title2")}</span>
          </h1>
          <p className="text-turquoise-muted mx-auto mb-10 max-w-2xl text-lg">
            {t("home.subtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="bg-teal-600 text-white hover:bg-teal-500">
                {t("home.cta")}
              </Button>
            </Link>
            <Link to="/emergency">
              <Button size="lg" variant="outline" className="border-app text-turquoise bg-card-theme/70">
                {t("home.emergency")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-20 md:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-app bg-card-theme/90 p-6 shadow-sm">
            <Icon className="mb-4 size-8 text-teal-600 dark:text-teal-400" />
            <h3 className="text-turquoise mb-2 text-lg font-semibold">{title}</h3>
            <p className="text-turquoise-muted text-sm">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
