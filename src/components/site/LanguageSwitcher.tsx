import { useEffect, useState } from "react";

const LANGUAGES = [
  ["en", "English"], ["fr", "Français"], ["es", "Español"], ["pt", "Português"], ["de", "Deutsch"],
  ["it", "Italiano"], ["nl", "Nederlands"], ["ar", "العربية"], ["zh-CN", "中文"], ["yo", "Yorùbá"],
  ["ig", "Igbo"], ["ha", "Hausa"], ["sw", "Kiswahili"],
] as const;

declare global {
  interface Window { googleTranslateElementInit?: () => void; google?: any }
}

function setCookie(lang: string) {
  const value = lang === "en" ? "" : `/en/${lang}`;
  const expiry = lang === "en" ? "; expires=Thu, 01 Jan 1970 00:00:00 GMT" : "";
  document.cookie = `googtrans=${value}; path=/${expiry}`;
  document.cookie = `googtrans=${value}; path=/; domain=${location.hostname}${expiry}`;
}

/** Translates the whole page using Google's website translator. */
export function LanguageSwitcher() {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const m = document.cookie.match(/googtrans=\/en\/([^;]+)/);
    if (m?.[1]) {
      setLang(m[1]);
      if (!document.getElementById("gt-script")) {
        window.googleTranslateElementInit = () => {
          new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "gt-holder");
        };
        const s = document.createElement("script");
        s.id = "gt-script";
        s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        document.body.appendChild(s);
      }
    }
  }, []);

  return (
    <>
      <div id="gt-holder" className="hidden" />
      <select
        aria-label="Change language"
        value={lang}
        onChange={(e) => { setCookie(e.target.value); location.reload(); }}
        className="border border-cocoa/30 bg-cream px-4 py-2 text-sm text-espresso focus:border-cocoa focus:outline-none"
      >
        {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </>
  );
}
