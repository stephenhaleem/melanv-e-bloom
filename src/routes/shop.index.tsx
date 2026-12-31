import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Layout";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { matchesTextureGroup, TEXTURE_GROUPS } from "@/lib/shopping-groups";
import { z } from "zod";
import {
  getProducts,
  getProductImage,
  type ShopifyProduct,
  getStartingPrice,
} from "@/lib/shopify";
import { Price } from "@/lib/currency";
import { useSiteContent } from "@/lib/site-content";
import { visibleCatalog } from "@/lib/storefront-presentation";
import { storefrontCopy } from "@/lib/storefront-copy";
import { getOriginalWigName } from "@/lib/shopping-experience";
import { cleanProductTitle, getProductCardDescriptor, getProductCategory, type ProductCategory } from "@/lib/storefront-products";

const CATEGORY_GROUPS: { id: ProductCategory; handle: string; title: string; description: string }[] = [
  { id: "wigs", handle: "wigs", title: "Wigs", description: "Choose your texture and construction." },
  { id: "crochet", handle: "crochet", title: "Crochet Hair", description: "Protective crochet styles." },
  { id: "bundles", handle: "bundles", title: "Bundles", description: "Textured bundles for your install." },
  { id: "clip-ins", handle: "clip-ins", title: "Clip-Ins", description: "Textured clip-ins for a seamless switch-up." },
];

const SHOP_SEARCH = z.object({
  view: z.enum(["style", "texture"]).optional().default("style"),
  group: z.string().optional(),
  type: z.enum(["wigs", "crochet", "bundles", "clip-ins"]).optional(),
  texture: z.enum(["coils", "curls", "straight", "bouncy"]).optional(),
  length: z.string().regex(/^\d+(?:\.\d+)?\s*(?:"|in(?:ch(?:es)?)?)?$/i).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
});

export const Route = createFileRoute("/shop/")({
  validateSearch: SHOP_SEARCH,
  loader: async () => {
    return { products: await getProducts(250) };
  },
  head: () => ({
    meta: [
      { title: "Shop | MELANVÉE" },
      {
        name: "description",
        content: "Shop MELANVÉE wigs, crochet hair, bundles and clip-ins.",
      },
      { property: "og:title", content: "Shop MELANVÉE" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:description",
        content: "Wigs, crochet hair, bundles and clip-ins.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { text } = useSiteContent();
  const { products: loadedProducts } = Route.useLoaderData();
  const { view, group, type, texture, length, minPrice, maxPrice } = Route.useSearch();
  const navigate = Route.useNavigate();
  function changeSearch(search: Partial<ReturnType<typeof Route.useSearch>>) {
    const next = {
      view,
      group,
      type,
      texture,
      length,
      minPrice,
      maxPrice,
      ...search,
    };
    if (document.documentElement.lang !== "en") {
      const params = new URLSearchParams();
      Object.entries(next).forEach(([key, value]) => {
        if (value !== undefined) params.set(key, String(value));
      });
      location.assign(`/shop?${params.toString()}`);
      return;
    }
    void navigate({ search: next });
  }
  const products = Array.from(new Map(visibleCatalog(loadedProducts).map((product) => [product.id, product])).values());
  const filteredProducts = products.filter((product) => {
    const category = getProductCategory(product.productType);
    if (type && category !== type) return false;
    if (texture && !matchesTextureGroup(product, TEXTURE_GROUPS.find((item) => item.handle === texture)!)) return false;
    if (length && !product.variants.edges.some(({ node }) =>
      node.selectedOptions.some((option) => /length/i.test(option.name) && option.value.toLowerCase().replace(/["”]|\s*in(?:ch(?:es)?)?$/gi, "").trim() === length.toLowerCase().replace(/["”]|\s*in(?:ch(?:es)?)?$/gi, "").trim()),
    )) return false;
    const price = getStartingPrice(product);
    if (minPrice !== undefined && price < minPrice) return false;
    if (maxPrice !== undefined && price > maxPrice) return false;
    return true;
  });
  const groups = view === "style"
    ? CATEGORY_GROUPS.map((category) => ({
        ...category,
        products: filteredProducts.filter((product) => getProductCategory(product.productType) === category.id),
      }))
    : TEXTURE_GROUPS.map((textureGroup) => ({
        id: textureGroup.handle,
        handle: textureGroup.handle,
        title: textureGroup.title,
        description: "",
        products: filteredProducts
          .filter((product) => matchesTextureGroup(product, textureGroup))
          .map((product) => ({ ...product, title: getOriginalWigName(product.title) })),
      }));
  const aliases: Record<string, string> = {
    "u-v-part-wigs": "wigs",
    "half-wigs": "wigs",
    "U/V Part Wigs": "wigs",
    "Half Wigs": "wigs",
    "Crochet Hair": "crochet",
    "Bundles": "bundles",
    "Clip-Ins": "clip-ins",
  };
  const selectedGroup = aliases[group ?? ""] ?? group;
  const visibleGroups = selectedGroup ? groups.filter((item) => item.handle === selectedGroup) : groups;
  const lengths = Array.from(new Set(products.flatMap((product) =>
    product.options.filter((option) => /length/i.test(option.name)).flatMap((option) => option.values),
  ))).sort((a, b) => parseFloat(a) - parseFloat(b));

  return (
    <SiteLayout>
      {/* Heading */}
      <section className="bg-cream py-16 md:py-20">
        <div className="container-luxe text-center max-w-2xl mx-auto space-y-4">
          <div className="eyebrow">{text("shop.eyebrow", "The Collection")}</div>
          <h1 className="font-display text-5xl md:text-6xl text-espresso text-balance">
            {text("shop.title", "Shop MELANVÉE")}
          </h1>
          <p className="text-muted-foreground">
            {text(
              "shop.description",
              "Your texture. Your style. Your way.",
            )}
          </p>
        </div>

        <div className="container-luxe mt-9 flex justify-center gap-6" role="tablist" aria-label="Shop by">
          {(["style", "texture"] as const).map((mode) => (
            <Button key={mode} variant="ghost" role="tab" aria-selected={view === mode}
              onClick={() => changeSearch({ view: mode, group: undefined })}
              className={`rounded-none border-b-2 px-2 text-sm ${view === mode ? "border-burgundy text-burgundy" : "border-transparent text-muted-foreground"}`}>
              Shop by {mode === "style" ? "Style" : "Texture"}
            </Button>
          ))}
        </div>
        <div className="container-luxe mt-6 flex flex-wrap justify-center gap-2">
          <Button variant={!selectedGroup ? "default" : "ghost"} className="rounded-none text-xs" onClick={() => changeSearch({ group: undefined })}>All {view === "style" ? "styles" : "textures"}</Button>
          {groups.map((item) => <Button key={item.handle} variant={selectedGroup === item.handle ? "default" : "ghost"} className="rounded-none text-xs" onClick={() => changeSearch({ group: item.handle })}>{item.title}</Button>)}
        </div>
        <div className="container-luxe mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4">
          <label className="space-y-1 text-xs text-muted-foreground">
            Product type
            <select value={type ?? ""} onChange={(event) => changeSearch({ type: (event.target.value || undefined) as ProductCategory | undefined, group: undefined })} className="w-full border border-border bg-ivory px-3 py-2 text-espresso">
              <option value="">All types</option>
              {CATEGORY_GROUPS.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Texture
            <select value={texture ?? ""} onChange={(event) => changeSearch({ texture: (event.target.value || undefined) as typeof texture })} className="w-full border border-border bg-ivory px-3 py-2 text-espresso">
              <option value="">All textures</option>
              {TEXTURE_GROUPS.map((item) => <option key={item.handle} value={item.handle}>{item.title}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Length
            <select value={length ?? ""} onChange={(event) => changeSearch({ length: event.target.value || undefined })} className="w-full border border-border bg-ivory px-3 py-2 text-espresso">
              <option value="">All lengths</option>
              {lengths.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <div className="space-y-1 text-xs text-muted-foreground">
            Price (£)
            <div className="flex gap-2">
              <input aria-label="Minimum price in pounds" type="number" min="0" placeholder="Min" value={minPrice ?? ""} onChange={(event) => changeSearch({ minPrice: event.target.value ? Number(event.target.value) : undefined })} className="w-1/2 min-w-0 border border-border bg-ivory px-3 py-2 text-espresso" />
              <input aria-label="Maximum price in pounds" type="number" min="0" placeholder="Max" value={maxPrice ?? ""} onChange={(event) => changeSearch({ maxPrice: event.target.value ? Number(event.target.value) : undefined })} className="w-1/2 min-w-0 border border-border bg-ivory px-3 py-2 text-espresso" />
            </div>
          </div>
        </div>
      </section>

      {/* SEGMENTS */}
      {visibleGroups.map((collection, idx) => {
        const items = collection.products;

        const isDark = idx % 2 === 1;
        return (
          <section
            key={collection.id}
            id={collection.handle}
            className={`scroll-mt-24 ${isDark ? "bg-cream" : "bg-ivory"}`}
          >
            <div className="container-luxe py-16 md:py-24">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14 border-b border-border pb-6">
                <div className="space-y-2 max-w-xl">
                  <div className="eyebrow">
                    <>No.0{idx + 1} · {items.length} {items.length === 1 ? "piece" : "pieces"}</>
                  </div>
                  <h2 className="font-serif text-4xl md:text-5xl text-espresso leading-[1.05]">
                    {storefrontCopy(collection.title)}.
                  </h2>
                  {collection.description && (
                    <p className="text-muted-foreground text-sm md:text-base">
                      {storefrontCopy(collection.description)}
                    </p>
                  )}
                </div>
              </div>

              {items.length === 0 && <p className="text-muted-foreground">No products match these filters.</p>}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                {items.map((p) => (
                  <ProductCard key={p.handle} product={p} shoppingView={view} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {selectedGroup && visibleGroups.length === 0 && (
        <section className="bg-ivory py-16">
          <div className="container-luxe text-center">
            <p role="status" className="text-muted-foreground">No collection found for this selection.</p>
            <Button variant="link" onClick={() => changeSearch({ group: undefined })}>View all {view === "style" ? "styles" : "textures"}</Button>
          </div>
        </section>
      )}

      <section className="bg-cocoa text-cream py-14">
        <div className="container-luxe flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <div className="eyebrow text-blush">
              {text("shop.consultation.eyebrow", "Not sure?")}
            </div>
            <p className="font-serif text-2xl mt-2">
              {text("shop.consultation.title", "A texture match, on us.")}
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 border border-cream px-8 py-4 text-[0.7rem] tracking-[0.3em] uppercase hover:bg-cream hover:text-cocoa transition"
          >
            Book a consultation <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

function ProductCard({ product: p, shoppingView }: { product: ShopifyProduct; shoppingView: "style" | "texture" }) {
  const image = getProductImage(p);

  return (
    <div className="group">
      <Link
        to="/shop/$slug"
        params={{ slug: p.handle }}
        search={{ view: shoppingView }}
        className="block relative aspect-[4/5] overflow-hidden bg-sand"
      >
        {image ? <img
          src={image}
          alt={cleanProductTitle(p.title)}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms]"
        /> : <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Photos coming soon</div>}
        <span className="absolute inset-x-3 bottom-3 bg-cocoa text-cream py-3 text-center text-[0.65rem] tracking-[0.25em] uppercase opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          View details
        </span>
      </Link>
      <div className="pt-4 space-y-1">
        <Link to="/shop/$slug" params={{ slug: p.handle }} search={{ view: shoppingView }} className="block">
          <h3 className="font-serif text-lg text-espresso hover:text-cocoa transition">
            {cleanProductTitle(storefrontCopy(p.title))}
          </h3>
        </Link>
        <p className="text-muted-foreground text-sm">{getProductCardDescriptor(p.title, p.productType)}</p>
        <p className="text-sm text-espresso">From <Price gbp={getStartingPrice(p)} /></p>
      </div>
    </div>
  );
}
