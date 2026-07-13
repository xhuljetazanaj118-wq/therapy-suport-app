import { useLanguage } from "@/context/LanguageContext";
import natyreImg from "@/assets/img/natyre.jpg";
import { cn } from "@/lib/utils";

export default function NatureHero({ title, subtitle, compact = false, borderTop = false, imageOnly = false }) {
  const { t } = useLanguage();
  const showText = !imageOnly && (title || subtitle);

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden",
        compact ? "h-56 md:h-64" : imageOnly ? "h-48 sm:h-64 md:h-80 lg:h-screen" : "h-screen"
      )}
    >
      <img
        src={natyreImg}
        alt={t("home.natureAlt")}
        className="nature-photo absolute inset-0 h-full w-full object-cover"
      />
      <div className="hero-overlay absolute inset-0" />
      {borderTop && (
        <div className="pointer-events-none absolute inset-x-0 top-8 z-20 mx-auto max-w-3xl border-t-[5px] border-teal-500 md:top-12" />
      )}
      {showText && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
          {title && (
            <h1 className={cn(
              "text-turquoise font-bold drop-shadow-sm",
              compact ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl"
            )}>
              {title}
            </h1>
          )}
          {subtitle && (
            <p className={cn(
              "text-turquoise-muted mt-2 max-w-md drop-shadow-sm",
              compact ? "text-base md:text-lg" : "text-lg"
            )}>
              {subtitle}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
