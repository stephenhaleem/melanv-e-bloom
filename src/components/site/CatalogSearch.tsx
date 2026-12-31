import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getProducts, getProductImage, getStartingPrice, type ShopifyProduct } from "@/lib/shopify";
import { Price } from "@/lib/currency";
import { searchCatalog } from "@/lib/catalog-search";
import { visibleCatalog } from "@/lib/storefront-presentation";

export function CatalogSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<ShopifyProduct[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open || products) return;
    let cancelled = false;
    setError(false);
    getProducts(250)
      .then((items) => {
        if (!cancelled) setProducts(items);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, products, attempt]);
  const matches = searchCatalog(visibleCatalog(products ?? []), query);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Search products"
        title="Search products"
        onClick={() => setOpen(true)}
        className="text-burgundy"
      >
        <Search size={19} strokeWidth={1.5} />
      </Button>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl gap-5 overflow-y-auto rounded-none border-burgundy/20 p-6 md:p-8">
        <DialogTitle className="font-display text-3xl font-normal text-burgundy">
          Find your next texture.
        </DialogTitle>
        <DialogDescription>Search the collection</DialogDescription>
        <div className="flex items-center gap-3 border-b border-burgundy pb-3">
          <Search size={18} className="shrink-0 text-burgundy" />
          <input
            aria-label="Search the collection"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try 4A, 4B, coil, kinky, yaki, bouncy…"
            className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        {!query.trim() ? (
          <div className="flex flex-wrap gap-2">
            {["Kimi Coil", "Straight", "Crochet"].map((term) => (
              <Button
                key={term}
                variant="ghost"
                className="rounded-none text-sm"
                onClick={() => setQuery(term)}
              >
                {term} <ArrowUpRight size={14} />
              </Button>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="text-sm text-muted-foreground">
            The collection couldn’t load.{" "}
            <Button variant="link" onClick={() => setAttempt((value) => value + 1)}>
              Try again
            </Button>
          </div>
        ) : products === null ? (
          <p role="status" className="text-sm text-muted-foreground">
            Searching the collection…
          </p>
        ) : matches.length === 0 ? (
          <div className="space-y-3">
            <p role="status" className="text-sm text-muted-foreground">
              No pieces found for “{query}”.
            </p>
            <Button asChild variant="link" className="px-0">
              <Link to="/shop" onClick={() => setOpen(false)}>
                Explore the collection <ArrowUpRight size={16} />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {matches.map((product) => (
              <Link
                key={product.id}
                to="/shop/$slug"
                params={{ slug: product.handle }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-4 py-3"
              >
                <img
                  src={getProductImage(product)}
                  alt={product.title}
                  className="h-20 w-16 shrink-0 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-xl text-burgundy">{product.title}</h3>
                  <p className="text-xs text-muted-foreground">{product.productType}</p>
                  <Price
                    gbp={getStartingPrice(product)}
                    className="mt-1 block text-sm text-burgundy"
                  />
                </div>
                <ArrowUpRight size={18} className="shrink-0 text-burgundy" />
              </Link>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
