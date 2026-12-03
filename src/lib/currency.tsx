import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CurrencyCode =
  | "GBP" | "USD" | "EUR" | "NGN" | "CAD" | "AUD" | "ZAR" | "GHS"
  | "KES" | "JPY" | "CNY" | "CHF" | "SEK" | "NZD" | "INR" | "BRL";

// Approximate GBP-base conversion rates (display only — not for checkout)
export const RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  GBP: { symbol: "£", rate: 1, label: "GBP · £" },
  USD: { symbol: "$", rate: 1.27, label: "USD · $" },
  EUR: { symbol: "€", rate: 1.17, label: "EUR · €" },
  NGN: { symbol: "₦", rate: 2050, label: "NGN · ₦" },
  CAD: { symbol: "C$", rate: 1.74, label: "CAD · C$" },
  AUD: { symbol: "A$", rate: 1.93, label: "AUD · A$" },
  ZAR: { symbol: "R", rate: 23.1, label: "ZAR · R" },
  GHS: { symbol: "GH₵", rate: 15.25, label: "GHS · GH₵" },
  KES: { symbol: "KSh", rate: 164, label: "KES · KSh" },
  JPY: { symbol: "¥", rate: 191, label: "JPY · ¥" },
  CNY: { symbol: "CN¥", rate: 9.2, label: "CNY · CN¥" },
  CHF: { symbol: "CHF ", rate: 1.12, label: "CHF · CHF" },
  SEK: { symbol: "kr", rate: 13.45, label: "SEK · kr" },
  NZD: { symbol: "NZ$", rate: 2.08, label: "NZD · NZ$" },
  INR: { symbol: "₹", rate: 107.5, label: "INR · ₹" },
  BRL: { symbol: "R$", rate: 6.8, label: "BRL · R$" },
};

type Ctx = { currency: CurrencyCode; setCurrency: (c: CurrencyCode) => void };
const CurrencyCtx = createContext<Ctx>({ currency: "GBP", setCurrency: () => {} });

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("GBP");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("melanvee:currency") : null;
    if (saved && saved in RATES) setCurrency(saved as CurrencyCode);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("melanvee:currency", currency);
  }, [currency]);

  return <CurrencyCtx.Provider value={{ currency, setCurrency }}>{children}</CurrencyCtx.Provider>;
}

export const useCurrency = () => useContext(CurrencyCtx);

const WHOLE_NUMBER_CURRENCIES = new Set<CurrencyCode>(["NGN", "KES", "JPY"]);

export function formatPrice(gbp: number, code: CurrencyCode) {
  const { symbol, rate } = RATES[code];
  const value = gbp * rate;
  const wholeNumber = WHOLE_NUMBER_CURRENCIES.has(code) || value >= 100;
  const amount = new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: wholeNumber ? 0 : 2,
    maximumFractionDigits: wholeNumber ? 0 : 2,
  }).format(value);
  return `${symbol}${amount}`;
}

export function Price({ gbp, className }: { gbp: number; className?: string }) {
  const { currency } = useCurrency();
  return <span className={className}>{formatPrice(gbp, currency)}</span>;
}
