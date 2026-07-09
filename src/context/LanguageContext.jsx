import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translations, getNested } from "@/lib/translations";

const LanguageContext = createContext(null);
const LANG_KEY = "therapy_lang";

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem(LANG_KEY) || "sq";
  });

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l) => setLangState(l);

  const t = useCallback(
    (key, vars = {}) => {
      let str = getNested(translations[lang], key) ?? getNested(translations.sq, key) ?? key;
      if (typeof str !== "string") return key;
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, v);
      });
      return str;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
