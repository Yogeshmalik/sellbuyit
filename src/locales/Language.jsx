import { createContext, useContext, useEffect, useState } from "react";
import { translate, readLanguage, saveLanguage } from "./translate.js";
const LanguageContext = createContext({
  language: "en",
  t: (text) => translate("en", text),
  setLanguage: () => {},
});
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readLanguage);
  useEffect(() => {
    document.documentElement.lang =
      language === "hi" ? "hi" : language === "hinglish" ? "hi-Latn" : "en";
    saveLanguage(language);
  }, [language]);
  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: (text) => translate(language, text) }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  return useContext(LanguageContext);
}
