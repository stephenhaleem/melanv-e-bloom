import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useCart } from "@/lib/cart";
import { COLLAB_URL } from "@/lib/site";
import { useSiteContent } from "@/lib/site-content";
import { CatalogSearch } from "./CatalogSearch";

const DESKTOP_LEFT = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
] as const;

const DESKTOP_RIGHT = [
  { to: "/why-we-exist", label: "Why We Exist" },
  { to: "/about", label: "Our Story" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const { text } = useSiteContent();
  const [open, setOpen] = useState(false);
  const { count, setOpen: setCartOpen } = useCart();

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-ivory/95 backdrop-blur">
      <div className="bg-burgundy py-2 text-[0.68rem] font-medium uppercase text-cream">
        <div className="container-luxe flex items-center gap-6">
          <div className="shipping-window min-w-0 flex-1 overflow-hidden" aria-label="Complimentary shipping on orders over £100. Worldwide shipping.">
            <div className="shipping-track flex w-max items-center" aria-hidden="true">
              {[0, 1, 2, 3].map((copy) => <div key={copy} className="flex shrink-0 items-center gap-10 pr-10"><span>{text("header.promo.primary", "Complimentary shipping on orders over £100")}</span><span className="h-px w-6 bg-cream/40" /><span>Worldwide shipping</span><span className="h-px w-6 bg-cream/40" /></div>)}
            </div>
          </div>
          <div className="hidden shrink-0 sm:block">
            <CurrencySwitcher tone="light" />
          </div>
        </div>
      </div>

      <div className="container-luxe flex h-[72px] items-center justify-between gap-4">
        <nav className="hidden flex-1 items-center gap-5 text-sm text-cocoa min-[1100px]:flex">
          {DESKTOP_LEFT.map((item) => (
            <Link key={item.to} to={item.to} className="transition-colors hover:text-espresso">
               {item.to === "/" ? text("nav.home", item.label) : text("nav.shop", item.label)}
            </Link>
          ))}
        </nav>

        <Button variant="ghost" size="icon"
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="text-cocoa min-[1100px]:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </Button>

        <Link
          to="/"
          onClick={closeMenu}
          className="absolute left-1/2 -translate-x-1/2 font-display text-xl text-cocoa sm:text-2xl md:text-3xl"
        >
          MELANVÉE
        </Link>

        <div className="flex flex-1 items-center justify-end gap-1 sm:gap-3">
          <nav className="hidden items-center gap-5 whitespace-nowrap text-sm text-cocoa min-[1100px]:flex">
            {DESKTOP_RIGHT.map((item) => (
              <Link key={item.to} to={item.to} className="transition-colors hover:text-espresso">
                {item.to === "/contact" ? text("nav.contact", item.label) : item.label}
              </Link>
            ))}
            <a
              href={COLLAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-espresso"
            >
              {text("nav.collab", "Collab")}
            </a>
          </nav>
          <CatalogSearch />
          <Button variant="ghost" size="icon"
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative text-cocoa transition-colors hover:text-espresso"
          >
            <ShoppingBag size={19} />
            <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-cocoa text-[0.6rem] text-cream">
              {count}
            </span>
          </Button>
        </div>
      </div>

      {open && (
        <div id="mobile-navigation" className="max-h-[calc(100dvh-108px)] overflow-y-auto border-t border-border/60 bg-ivory min-[1100px]:hidden">
          <nav className="container-luxe flex flex-col gap-3 py-4 text-[0.85rem] uppercase tracking-[0.18em] text-cocoa">
            <Link to="/" onClick={closeMenu} className="border-b border-border/40 py-2">
              {text("nav.home", "Home")}
            </Link>
            <Link to="/shop" onClick={closeMenu} className="border-b border-border/40 py-2">
              {text("nav.shop", "Shop")}
            </Link>
            <Link to="/why-we-exist" onClick={closeMenu} className="border-b border-border/40 py-2">
              Why We Exist
            </Link>
            <Link to="/about" onClick={closeMenu} className="border-b border-border/40 py-2">
              Our Story
            </Link>
            <a
              href={COLLAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className="border-b border-border/40 py-2"
            >
              {text("nav.collab", "Collab")}
            </a>
            <Link to="/faq" onClick={closeMenu} className="border-b border-border/40 py-2">
              FAQ
            </Link>
            <Link to="/contact" onClick={closeMenu} className="border-b border-border/40 py-2">
              {text("nav.contact", "Contact")}
            </Link>
            <div className="space-y-4 pt-3 pb-2 normal-case tracking-normal">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.14em]">Currency</p>
                <CurrencySwitcher size="lg" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.14em]">Language</p>
                <LanguageSwitcher initializeTranslation={false} />
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
