import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useCurrency, RATES, type CurrencyCode } from "@/lib/currency";

const NAMES: Record<CurrencyCode, string> = {
  GBP: "British Pound",
  USD: "US Dollar",
  EUR: "Euro",
  NGN: "Nigerian Naira",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  ZAR: "South African Rand",
  GHS: "Ghanaian Cedi",
  KES: "Kenyan Shilling",
  JPY: "Japanese Yen",
  CNY: "Chinese Yuan",
  CHF: "Swiss Franc",
  SEK: "Swedish Krona",
  NZD: "New Zealand Dollar",
  INR: "Indian Rupee",
  BRL: "Brazilian Real",
};

export function CurrencySwitcher({ tone = "dark", size = "sm" }: { tone?: "dark" | "light"; size?: "sm" | "lg" }) {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);

  const color = tone === "light" ? "text-cream hover:text-blush" : "text-cocoa hover:text-espresso";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={size === "lg" ? "flex max-w-full items-center gap-2 border border-cocoa/30 bg-cream px-4 py-2 text-left text-sm font-medium text-espresso hover:border-cocoa" : `flex items-center gap-1 text-[0.68rem] font-medium uppercase ${color}`}
        aria-label="Change currency"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {RATES[currency].symbol} {currency}{size === "lg" ? ` · ${NAMES[currency]}` : ""} <ChevronDown size={11} className={`shrink-0 ${open ? "rotate-180 transition" : "transition"}`} />
      </button>
      {open && (
        <div role="listbox" aria-label="Available currencies" className="absolute right-0 top-full z-50 mt-2 max-h-80 w-72 max-w-[calc(100vw-2.5rem)] overflow-y-auto border border-border bg-ivory shadow-lg">
          {(Object.keys(RATES) as CurrencyCode[]).map((c) => (
            <button
              type="button"
              role="option"
              aria-selected={currency === c}
              key={c}
              onClick={() => { setCurrency(c); setOpen(false); }}
              className={`block w-full px-4 py-3 text-left text-sm font-medium hover:bg-cream ${currency === c ? "bg-cream text-cocoa" : "text-espresso"}`}
            >
              {c} · {NAMES[c]} <span className="text-muted-foreground">({RATES[c].symbol.trim()})</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
