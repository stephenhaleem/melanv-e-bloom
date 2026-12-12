import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";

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
  let failed = false;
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
    script.onerror = () => { failed = true; script.remove(); };
    document.body.appendChild(script);
  }
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (failed) throw new Error("Translation unavailable");
    initialize();
    const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (select?.options.length) return select;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  throw new Error("Translation unavailable");
}

/** Translates the whole page using Google's website translator. */
export function LanguageSwitcher({ initializeTranslation = true }: { initializeTranslation?: boolean }) {
  const statusId = useId();
  const [lang, setLang] = useState("en");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function changeLanguage(next: string) {
    setError("");
    setCookie(next);
    try { localStorage.setItem("melanvee-language", next); } catch { /* Cookies remain the fallback. */ }
    // Start from an untouched document; Google's text replacement must not compete
    // with React updates from the previous language.
    location.reload();
  }

  async function applyLanguage(next: string) {
    setBusy(true);
    try {
      const select = await translatorSelect();
      if (!Array.from(select.options).some((option) => option.value === next)) throw new Error("Language unavailable");
      setCookie(next);
      select.value = next;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      const deadline = Date.now() + 20000;
      while (!document.documentElement.matches(".translated-ltr, .translated-rtl")) {
        if (Date.now() >= deadline) throw new Error("Translation did not apply");
        await new Promise((resolve) => window.setTimeout(resolve, 100));
      }
      document.documentElement.lang = next;
    } catch {
      setError("Google Translate couldn’t load. Allow it in your browser or choose English, then try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const m = document.cookie.match(/googtrans=\/en\/([^;]+)/);
    let saved = m?.[1] ?? "en";
    try { saved = localStorage.getItem("melanvee-language") ?? saved; } catch { /* Use the cookie. */ }
    if (LANGUAGES.some(([code]) => code === saved)) {
      setLang(saved);
      if (saved !== "en" && initializeTranslation) {
        setCookie(saved);
        void applyLanguage(saved);
      }
    }
    if (!initializeTranslation) return;
    // A fresh document on each destination keeps translated text out of React's
    // reconciliation and reapplies the saved language on every page.
    const navigateTranslated = (event: MouseEvent) => {
      if (saved === "en" || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!(target instanceof HTMLAnchorElement) || target.target || target.hasAttribute("download")) return;
      const url = new URL(target.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      event.preventDefault();
      event.stopPropagation();
      location.assign(url.href);
    };
    document.addEventListener("click", navigateTranslated, true);
    return () => document.removeEventListener("click", navigateTranslated, true);
  }, [initializeTranslation]);

  return (
    <div className="notranslate max-w-64" translate="no">
      {initializeTranslation && <div id="gt-holder" className="sr-only" aria-hidden="true" />}
      <select
        aria-label="Change language"
        value={lang}
        aria-busy={busy}
        aria-describedby={busy || error ? statusId : undefined}
        onChange={(e) => { void changeLanguage(e.target.value); }}
        className="max-w-full border border-cocoa/30 bg-cream px-4 py-2 text-sm font-medium text-espresso focus:border-cocoa focus:outline-none"
      >
        {LANGUAGES.map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
      {(busy || error) && <p id={statusId} role="status" className="mt-2 text-xs leading-relaxed text-espresso"><span>{busy ? "Changing language…" : error}</span></p>}
      {error && <Button variant="link" className="h-auto px-0 py-2 text-xs" onClick={() => { setError(""); void applyLanguage(lang); }}>Try again</Button>}
    </div>
  );
}
