import { useEffect, useState } from "react";

const LANGUAGES = [
  ["en", "English"], ["fr", "Français"], ["es", "Español"], ["pt", "Português"], ["de", "Deutsch"],
  ["it", "Italiano"], ["nl", "Nederlands"], ["ar", "العربية"], ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"],
  ["ja", "日本語"], ["ko", "한국어"], ["hi", "हिन्दी"], ["ur", "اردو"], ["ru", "Русский"],
  ["pl", "Polski"], ["tr", "Türkçe"], ["el", "Ελληνικά"], ["sv", "Svenska"], ["da", "Dansk"],
  ["no", "Norsk"], ["fi", "Suomi"], ["th", "ไทย"], ["vi", "Tiếng Việt"], ["ha", "Hausa"], ["sw", "Kiswahili"],
] as const;

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: { translate?: { TranslateElement: new (options: { pageLanguage: string; autoDisplay: boolean; includedLanguages: string }, holder: string) => unknown } };
  }
}

function setCookie(lang: string) {
  const parts = location.hostname.split(".");
  // Clear older domain cookies so returning to English cannot retain a translation.
  for (let index = 0; index < parts.length - 1; index += 1) {
    document.cookie = `googtrans=; path=/; domain=${parts.slice(index).join(".")}; max-age=0`;
  }
  document.cookie = lang === "en"
    ? "googtrans=; path=/; max-age=0"
    : `googtrans=/en/${lang}; path=/; max-age=31536000; SameSite=Lax`;
}

async function translatorSelect(): Promise<HTMLSelectElement> {
  const initialize = () => {
    const TranslateElement = window.google?.translate?.TranslateElement;
    if (TranslateElement && !document.querySelector(".goog-te-combo")) {
      new TranslateElement({ pageLanguage: "en", autoDisplay: false, includedLanguages: LANGUAGES.map(([code]) => code).join(",") }, "gt-holder");
    }
  };
  window.googleTranslateElementInit = initialize;
  initialize();
  if (!document.getElementById("gt-script")) {
    const script = document.createElement("script");
    script.id = "gt-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    script.onerror = () => script.remove();
    document.body.appendChild(script);
  }
  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (select?.options.length) return select;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  throw new Error("Translation unavailable");
}

/** Translates the whole page using Google's website translator. */
export function LanguageSwitcher() {
  const [lang, setLang] = useState("en");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function changeLanguage(next: string) {
    setError("");
    if (next === "en") {
      setCookie("en");
      location.reload();
      return;
    }
    setBusy(true);
    try {
      const select = await translatorSelect();
      if (!Array.from(select.options).some((option) => option.value === next)) throw new Error("Language unavailable");
      setCookie(next);
      select.value = next;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      setLang(next);
      document.documentElement.lang = next;
    } catch {
      setError("Translation couldn’t load. Please try again or allow Google Translate in your browser.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const m = document.cookie.match(/googtrans=\/en\/([^;]+)/);
    const saved = m?.[1];
    if (saved && LANGUAGES.some(([code]) => code === saved)) {
      void changeLanguage(saved);
    }
  }, []);

  return (
    <div className="notranslate max-w-64" translate="no">
      <div id="gt-holder" className="hidden" />
      <select
        aria-label="Change language"
        value={lang}
        disabled={busy}
        aria-busy={busy}
        aria-describedby={busy || error ? "language-status" : undefined}
        onChange={(e) => { void changeLanguage(e.target.value); }}
        className="max-w-full border border-cocoa/30 bg-cream px-4 py-2 text-sm font-medium text-espresso focus:border-cocoa focus:outline-none"
      >
        {LANGUAGES.map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
      {(busy || error) && <p id="language-status" role="status" className="mt-2 text-xs leading-relaxed text-espresso">{busy ? "Changing language…" : error}</p>}
    </div>
  );
}
