import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Layout";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEXTURE_GROUPS } from "@/lib/shopping-groups";
import { z } from "zod";
import {
  getCollectionsWithProducts,
  getProducts,
  getProductImage,
  type ShopifyProduct,
} from "@/lib/shopify";
import { useSiteContent } from "@/lib/site-content";
import { isRetiredEdit, isHotTools, visibleCatalog } from "@/lib/storefront-presentation";
import { storefrontCopy } from "@/lib/storefront-copy";
import { getOriginalWigName, getStyleListingTitle, getStyleListings, type Construction } from "@/lib/shopping-experience";
import { isCrochetStyleLabel, matchesHomeStyleGroup } from "@/lib/home-collection-matching";

export const Route = createFileRoute("/shop/")({
  validateSearch: z.object({ view: z.enum(["style", "texture"]).optional().default("style"), group: z.string().optional() }),
  loader: async () => {
    const [collections, products] = await Promise.all([getCollectionsWithProducts(), getProducts(50)]);
    return { collections, products };
  },
  head: () => ({
    meta: [
      { title: "Shop | MELANVÉE" },
      {
        name: "description",
        content: "Shop MELANVÉE | U/V Part Wigs, Half Wigs, Crochet, Layered Wigs and Hot Tools.",
      },
      { property: "og:title", content: "Shop MELANVÉE" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:description",
        content: "U/V Part Wigs, Half Wigs, Crochet, Layered Wigs and Hot Tools.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { text } = useSiteContent();
  const { collections: loadedCollections, products: loadedProducts } = Route.useLoaderData();
  const visibleProducts = visibleCatalog([
    ...loadedProducts,
    ...loadedCollections.flatMap((collection) => collection.products),
  ]).filter((product) => !isHotTools(product));
  const collections = loadedCollections
    .filter((collection) => !isRetiredEdit(`${collection.title} ${collection.handle}`))
    .map((collection) => ({ ...collection, products: isHotTools(collection) ? [] : visibleCatalog(collection.products) }))
    .filter((collection) => collection.products.length > 0 || isHotTools(collection));
  if (!collections.some((collection) => isHotTools(collection))) {
    collections.push({ id: "hot-tools", handle: "hot-tools", title: "Hot Tools", description: "", products: [] });
  }
  const textureStyleCollections = collections.filter((collection) => {
    const title = collection.title.toLowerCase().trim();
    const handle = collection.handle.toLowerCase().trim();
    return /^(curly|bouncy|straight)(?:[\s-]+wigs)?$/.test(title)
      || /^(curly|bouncy|straight)(?:-+wigs)?$/.test(handle);
  });
  const styleCollections = collections.filter((collection) => !textureStyleCollections.includes(collection));
  const { view, group } = Route.useSearch();
  const navigate = Route.useNavigate();
  function changeView(search: { view: "style" | "texture"; group?: string }) {
    if (document.documentElement.lang !== "en") {
      const params = new URLSearchParams({ view: search.view });
      if (search.group) params.set("group", search.group);
      location.assign(`/shop?${params.toString()}`);
      return;
    }
    void navigate({ search });
  }
  const products = Array.from(new Map(visibleProducts.map((product) => [product.id, product])).values());
  const styleListings = products.flatMap((product) => getStyleListings(product));

  const baseGroups = view === "texture"
    ? TEXTURE_GROUPS.map((texture) => {
        const textureProducts = products.filter((product) =>
          product.productType !== "Hot Tools" &&
          texture.match.some((match) => `${product.title} ${product.productType}`.toLowerCase().includes(match)),
        );
        const unique = Array.from(new Map(textureProducts.map((product) => [
          getOriginalWigName(product.title).toLowerCase(),
          { ...product, title: getOriginalWigName(product.title) },
        ])).values());
        return { id: texture.handle, handle: texture.handle, title: texture.title, description: "", products: unique };
      })
    : styleCollections.map((collection) => ({
        ...collection,
        products: collection.products.map((product) => ({
          ...product,
          title: getStyleListingTitle(product),
        })),
      }));
  const homeStyleGroups = [
    { id: "u-v-part-wigs", handle: "u-v-part-wigs", title: "U/V Part Wigs", description: "Exact U/V-Part listings.", products: styleListings.filter((product) => product.listingConstruction === "U/V-Part Wig") },
    { id: "half-wigs", handle: "half-wigs", title: "Half Wigs", description: "Exact Half Wig listings.", products: styleListings.filter((product) => product.listingConstruction === "Half Wig") },
    { id: "crochet", handle: "crochet", title: "Crochet Hair", description: "Protective crochet styles.", products: products.filter((product) => matchesHomeStyleGroup(product, "crochet")) },
  ];
  const featuredGroups = [
    { id: "bundles", handle: "bundles", title: "Bundles", description: "Raw textured weft.", products: [] },
    { id: "clip-ins", handle: "clip-ins", title: "Clip-Ins", description: "Textured clip-in pieces for a seamless switch-up.", products: [] },
  ];
  const groups = view === "style"
    ? [
        ...homeStyleGroups,
        ...baseGroups.filter((item) =>
          !homeStyleGroups.some(
            (featured) =>
              item.handle === featured.handle ||
              item.title === featured.title ||
              (featured.id === "crochet" && isCrochetStyleLabel(`${item.title} ${item.handle}`)),
          ),
        ),
        ...featuredGroups.filter((featured) =>
          !baseGroups.some((item) => item.handle === featured.handle || item.title === featured.title),
        ),
      ]
    : baseGroups;
  const groupAliases: Record<string, string> = {
    "Half Wigs": "half-wigs",
    "Crochet Hair": "crochet",
  };
  const selectedGroup = groupAliases[group ?? ""] ?? group;
  const visibleGroups = selectedGroup
    ? groups.filter((item) => item.handle === selectedGroup || item.title === selectedGroup)
    : groups;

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
              onClick={() => changeView({ view: mode })}
              className={`rounded-none border-b-2 px-2 text-sm ${view === mode ? "border-burgundy text-burgundy" : "border-transparent text-muted-foreground"}`}>
              Shop by {mode === "style" ? "Style" : "Texture"}
            </Button>
          ))}
        </div>
        <div className="container-luxe mt-6 flex flex-wrap justify-center gap-2">
          <Button variant={!group ? "default" : "ghost"} className="rounded-none text-xs" onClick={() => changeView({ view })}>All {view === "style" ? "styles" : "textures"}</Button>
          {groups.map((item) => <Button key={item.handle} variant={group === item.handle || group === item.title ? "default" : "ghost"} className="rounded-none text-xs" onClick={() => changeView({ view, group: item.handle })}>{item.title}</Button>)}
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
                    {isHotTools(collection) ? "Coming soon" : <>No.0{idx + 1} · {items.length} {items.length === 1 ? "piece" : "pieces"}</>}
                  </div>
                  <h2 className="font-serif text-4xl md:text-5xl text-espresso leading-[1.05]">
                    {storefrontCopy(collection.title)}.
                  </h2>
                  {collection.description && !isHotTools(collection) && (
                    <p className="text-muted-foreground text-sm md:text-base">
                      {storefrontCopy(collection.description)}
                    </p>
                  )}
                </div>
              </div>

               {items.length === 0 && <p className="text-muted-foreground">{isHotTools(collection) ? "Coming soon." : "New pieces arriving soon."}</p>}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                {items.map((p) => (
                  <ProductCard key={p.handle} product={p} shoppingView={view} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {group && visibleGroups.length === 0 && (
        <section className="bg-ivory py-16">
          <div className="container-luxe text-center">
            <p role="status" className="text-muted-foreground">No collection found for this selection.</p>
            <Button variant="link" onClick={() => changeView({ view })}>View all {view === "style" ? "styles" : "textures"}</Button>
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

function ProductCard({ product: p, shoppingView }: { product: ShopifyProduct & { listingConstruction?: Construction }; shoppingView: "style" | "texture" }) {
  const image = getProductImage(p);
  const optionSummary = p.options
    .map((option) => option.name)
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="group">
      <Link
        to="/shop/$slug"
        params={{ slug: p.handle }}
        search={{ view: shoppingView, ...(p.listingConstruction ? { construction: p.listingConstruction } : {}) }}
        className="block relative aspect-[4/5] overflow-hidden bg-sand"
      >
        <img
          src={image}
          alt={p.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms]"
        />
        <span className="absolute inset-x-3 bottom-3 bg-cocoa text-cream py-3 text-center text-[0.65rem] tracking-[0.25em] uppercase opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          View details
        </span>
      </Link>
      <div className="pt-4 space-y-1">
        <Link to="/shop/$slug" params={{ slug: p.handle }} search={{ view: shoppingView, ...(p.listingConstruction ? { construction: p.listingConstruction } : {}) }} className="block">
          <h3 className="font-serif text-lg text-espresso hover:text-cocoa transition">
            {p.title}
          </h3>
        </Link>
        <p className="text-muted-foreground text-[0.7rem] tracking-[0.18em] uppercase">
          {optionSummary || "Available now"}
        </p>
      </div>
    </div>
  );
}
