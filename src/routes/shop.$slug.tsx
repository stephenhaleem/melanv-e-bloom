import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart, ChevronLeft, Check, Truck, Sparkles, ShieldCheck, Play } from "lucide-react";
import { SiteLayout } from "@/components/site/Layout";
import { Price } from "@/lib/currency";
import { useCart } from "@/lib/cart";
import { getProductDetails } from "@/lib/product-details";
import { ProductReviews } from "@/components/site/ProductReviews";
import {
  findVariant,
  getProductByHandle,
  getProductImage,
  getProducts,
  getStartingPrice,
  type ShopifyProduct,
} from "@/lib/shopify";
import { useSiteContent } from "@/lib/site-content";
import { isHotTools, visibleCatalog } from "@/lib/storefront-presentation";
import { storefrontCopy } from "@/lib/storefront-copy";
import { getOriginalWigName, getVisibleVariantOptions, isConstructionOptionName, type Construction, type ShoppingView } from "@/lib/shopping-experience";
import { z } from "zod";

export const Route = createFileRoute("/shop/$slug")({
  validateSearch: z.object({
    view: z.enum(["style", "texture"]).optional(),
    construction: z.enum(["Half Wig", "U-Part Wig", "V-Part Wig", "U/V-Part Wig"]).optional(),
  }),
  loader: async ({ params }) => {
    const product = await getProductByHandle(params.slug);
    if (!product) throw notFound();
    const products = await getProducts(50);
    return {
      product,
      related: products.filter((candidate) => candidate.id !== product.id).slice(0, 4),
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: isHotTools(loaderData.product) ? "Hot Tools, coming soon | MELANVÉE" : `${storefrontCopy(loaderData.product.title)} | MELANVÉE` },
          { name: "description", content: isHotTools(loaderData.product) ? "MELANVÉE Hot Tools are coming soon." : loaderData.product.description },
          { property: "og:title", content: isHotTools(loaderData.product) ? "Hot Tools, coming soon | MELANVÉE" : `${storefrontCopy(loaderData.product.title)} | MELANVÉE` },
          { property: "og:description", content: isHotTools(loaderData.product) ? "MELANVÉE Hot Tools are coming soon." : loaderData.product.description },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(!isHotTools(loaderData.product) && getProductImage(loaderData.product).startsWith("https://") ? [
            { property: "og:image", content: getProductImage(loaderData.product) },
            { name: "twitter:image", content: getProductImage(loaderData.product) },
          ] : []),
        ]
      : [
          { title: "Product unavailable | MELANVÉE" },
          { name: "description", content: "This MELANVÉE product is currently unavailable." },
          { property: "og:title", content: "Product unavailable | MELANVÉE" },
          { property: "og:description", content: "This MELANVÉE product is currently unavailable." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ],
  }),
  notFoundComponent: () => <ProductNotFound />,
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  if (isHotTools(product)) return <SiteLayout><section className="container-luxe py-16 md:py-24"><p className="eyebrow">Coming soon</p><h1 className="mt-4 font-display text-4xl text-burgundy md:text-5xl">Hot Tools</h1><p className="mt-5 text-muted-foreground">Coming soon.</p><Link to="/shop" className="mt-8 inline-block border-b border-burgundy pb-1 text-sm text-burgundy">Shop textured hair</Link></section></SiteLayout>;
  return <AvailableProductPage />;
}

function AvailableProductPage() {
  const { text } = useSiteContent();
  const { product: loadedProduct, related }: { product: ShopifyProduct; related: ShopifyProduct[] } =
    Route.useLoaderData();
  const { view = "style", construction } = Route.useSearch();
  const shoppingView: ShoppingView = view;
  const listingConstruction = construction;
  const product = useMemo(
    () => visibleCatalog([loadedProduct])[0] ?? loadedProduct,
    [loadedProduct],
  );
  const { add } = useCart();
  const firstVariant =
    product.variants.edges.find(({ node }) =>
      node.availableForSale && matchesListingConstruction(node.selectedOptions, listingConstruction),
    )?.node ??
    product.variants.edges[0]?.node;
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (firstVariant?.selectedOptions ?? []).map(({ name, value }) => [name, value]),
    ),
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState(false);
  const [selectedImage, setSelectedImage] = useState(getProductImage(product));
  const variant = findVariant(product, selectedOptions);
  const gallery = getProductGallery(product);
  const selectedMedia = gallery.find((item) => item.src === selectedImage) ?? gallery[0];
  const selectedConstruction = Object.entries(selectedOptions).find(([name]) => isConstructionOptionName(name))?.[1];
  const customizationNote = text(
    "product.customization.note",
    "Looking to customize your order? Message hello@melanvee.com.",
  );
  const customizationParts = customizationNote.split("hello@melanvee.com");

  useEffect(() => {
    setSelectedImage(getProductImage(product) || getProductGallery(product)[0]?.src || "");
    setSelectedOptions(
      Object.fromEntries(
        (
          product.variants.edges.find(({ node }) =>
            node.availableForSale && matchesListingConstruction(node.selectedOptions, listingConstruction),
          )?.node.selectedOptions ??
          product.variants.edges[0]?.node.selectedOptions ??
          []
        ).map(({ name, value }) => [name, value]),
      ),
    );
  }, [product, listingConstruction]);

  const onAdd = async () => {
    if (!variant?.availableForSale) return;
    setAdding(true);
    setAddError(false);
    try {
      await add(variant.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (error) {
      console.error("[shopify] Could not add product to cart:", error);
      setAddError(true);
    } finally {
      setAdding(false);
    }
  };

  return (
    <SiteLayout>
      <div className="container-luxe pt-6 pb-2">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1 text-[0.7rem] tracking-[0.22em] uppercase text-cocoa hover:text-espresso"
        >
          <ChevronLeft size={14} /> Shop
        </Link>
      </div>

      <section className="container-luxe py-8 md:py-12 grid md:grid-cols-2 gap-8 md:gap-16">
        {/* Image */}
        {gallery.length > 0 && (
          <div className="space-y-3">
            <div className="aspect-[4/5] bg-sand overflow-hidden">
              {selectedMedia?.kind === "video" ? (
                <video
                  src={selectedMedia.src}
                  poster={selectedMedia.poster}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`${product.title} installation video`}
                  className="h-full w-full object-cover"
                />
              ) : selectedMedia ? (
                <img src={selectedMedia.src} alt={selectedMedia.alt || product.title} className="w-full h-full object-cover" />
              ) : null}
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((item) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setSelectedImage(item.src)}
                    aria-label={item.kind === "video" ? "View installation video" : `View ${item.alt || "product"} photo`}
                    className={`relative aspect-square bg-sand overflow-hidden transition ${selectedImage === item.src ? "opacity-100" : "opacity-70 hover:opacity-100"}`}
                  >
                    {item.poster ? (
                      <img src={item.poster} alt={item.kind === "video" ? "" : item.alt || product.title} className="h-full w-full object-cover" />
                    ) : item.kind === "image" ? (
                      <img src={item.src} alt={item.alt || product.title} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center bg-cocoa text-cream">
                        <Play size={18} />
                      </span>
                    )}
                    {item.kind === "video" && <span className="absolute bottom-1 left-1 bg-cocoa/80 px-1.5 py-0.5 text-[0.6rem] text-cream">Video</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Details */}
        <div className="space-y-7 md:py-4">
          <div>
            <div className="eyebrow">{product.productType || "The Collection"}</div>
            <h1 className="font-serif text-4xl md:text-5xl text-espresso mt-3 leading-[1.05]">
              {shoppingView === "texture"
                ? getOriginalWigName(product.title)
                : selectedConstruction
                  ? `${getOriginalWigName(product.title)} ${selectedConstruction}`
                  : listingConstruction
                    ? `${getOriginalWigName(product.title)} ${listingConstruction}`
                    : product.title}
            </h1>
          </div>

          <p className="text-muted-foreground leading-relaxed max-w-md whitespace-pre-line">
            {product.description || "Discover the MELANVÉE signature collection."}
          </p>
          <p className="text-sm text-muted-foreground">
            {customizationParts.length > 1 ? (
              <>
                {customizationParts[0]}
                <a
                  href="mailto:hello@melanvee.com"
                  className="text-cocoa underline underline-offset-4"
                >
                  hello@melanvee.com
                </a>
                {customizationParts.slice(1).join("hello@melanvee.com")}
              </>
            ) : (
              customizationNote
            )}
          </p>

          {getVisibleVariantOptions(product, shoppingView, listingConstruction)
            .map((option) => (
              <div key={option.name} className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    {isConstructionOptionName(option.name) ? "Construction" : option.name}
                  </span>
                  <span className="text-[0.7rem] text-muted-foreground">
                    {selectedOptions[option.name]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setSelectedOptions((current) => ({ ...current, [option.name]: value }))
                      }
                      className={`px-4 py-3 text-xs border transition ${
                        selectedOptions[option.name] === value
                          ? "bg-cocoa text-cream border-cocoa"
                          : "bg-ivory text-cocoa border-border hover:border-cocoa"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            ))}

          <div>
            <Price
              gbp={variant ? Number(variant.price.amount) : getStartingPrice(product)}
              className="text-2xl font-serif text-espresso"
            />
            <p className="mt-1 text-sm text-muted-foreground">
              4 interest-free payments of{" "}
              <Price gbp={(variant ? Number(variant.price.amount) : getStartingPrice(product)) / 4} />{" "}
              with Klarna/Clearpay, subject to eligibility.
            </p>
          </div>

          <div className="space-y-3">
            <span className="eyebrow">Quantity</span>
            <div className="inline-flex items-center border border-border">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="w-10 h-10 hover:bg-cream"
              >
                −
              </button>
              <span className="w-12 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-10 h-10 hover:bg-cream">
                +
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => void onAdd()}
              disabled={!variant?.availableForSale || adding}
              className="flex-1 bg-cocoa text-cream py-4 text-[0.72rem] tracking-[0.3em] uppercase hover:bg-espresso transition flex items-center justify-center gap-2"
            >
              {added ? (
                <>
                  <Check size={14} /> Added
                </>
              ) : adding ? (
                "Adding…"
              ) : variant?.availableForSale ? (
                "Add to bag"
              ) : (
                "Sold out"
              )}
            </button>
            <button
              aria-label="Wishlist"
              className="w-14 h-14 border border-cocoa text-cocoa hover:bg-cocoa hover:text-cream transition flex items-center justify-center"
            >
              <Heart size={16} />
            </button>
          </div>
          {addError && (
            <p role="alert" className="text-sm text-destructive">
              We couldn’t add this item to your bag. Please try again.
            </p>
          )}

          <ul className="space-y-2 border-t border-border pt-5 text-sm text-cocoa">
            <li className="flex items-center gap-2"><Truck size={15} /> Free worldwide shipping on orders over £100</li>
            <li className="flex items-center gap-2"><Sparkles size={15} /> 100% virgin human hair</li>
            <li className="flex items-center gap-2"><ShieldCheck size={15} /> Dispatch 1-3 business days</li>
          </ul>
          <details className="border-y border-border py-4">
            <summary className="cursor-pointer font-serif text-lg text-espresso">Product details</summary>
            <dl className="mt-3 divide-y divide-border text-sm">
              {getProductDetails(product.title, product.productType, product.options).points.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[7rem_1fr] gap-4 py-3">
                  <dt className="eyebrow pt-0.5">{label}</dt>
                  <dd className="text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </details>
          <details className="border-b border-border pb-4">
            <summary className="cursor-pointer font-serif text-lg text-espresso">Shipping and returns</summary>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Free worldwide shipping on orders over £100</li>
              <li>Dispatch: 1-3 business days</li>
              <li>Delivery: UK/USA 3-5 business days; rest of world 3-8 business days</li>
              <li>Returns: within 7 days if unworn; please see our <a href="/policies#returns" className="text-cocoa underline underline-offset-4">returns policy</a>.</li>
            </ul>
          </details>
        </div>
      </section>

      <ProductReviews productId={product.handle} />

      {related.length > 0 && (
        <section className="container-luxe py-16 md:py-20 border-t border-border mt-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="eyebrow">{text("product.related.eyebrow", "Pairs with")}</div>
              <h2 className="font-serif text-3xl text-espresso mt-2">
                {text("product.related.title", "More from the collection")}
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-[0.7rem] tracking-[0.25em] uppercase text-cocoa border-b border-cocoa pb-1"
            >
              {text("product.related.link", "View all")}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {visibleCatalog(related).map((p) => (
              <Link key={p.handle} to="/shop/$slug" params={{ slug: p.handle }} className="group">
                <div className="aspect-[4/5] bg-sand overflow-hidden">
                  <img
                    src={getProductImage(p)}
                    alt={p.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms]"
                  />
                </div>
                <h3 className="font-serif text-lg text-espresso mt-3">{p.title}</h3>
                <Price gbp={getStartingPrice(p)} className="text-cocoa text-sm" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}

function getProductGallery(product: ShopifyProduct): {
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
}[] {
  const media = product.media?.edges.flatMap(({ node }) => {
    if (node.mediaContentType === "IMAGE" && node.image?.url.trim()) {
      return [{ kind: "image" as const, src: node.image.url, alt: node.alt || node.image.altText || "" }];
    }
    if (node.mediaContentType === "VIDEO") {
      const source = node.sources?.find((item) => item.mimeType.startsWith("video/")) ?? node.sources?.[0];
      if (source?.url.trim()) {
        return [{
          kind: "video" as const,
          src: source.url,
          poster: node.previewImage?.url,
          alt: node.alt || "",
        }];
      }
    }
    return [];
  }) ?? [];
  if (media.length > 0) return media;
  return product.images.edges
    .map(({ node }) => node)
    .filter((image) => image.url.trim())
    .map((image) => ({ kind: "image" as const, src: image.url, alt: image.altText || "" }));
}

function matchesListingConstruction(
  selectedOptions: Array<{ name: string; value: string }>,
  construction?: Construction,
): boolean {
  if (!construction) return true;
  const value = selectedOptions.find(({ name }) => isConstructionOptionName(name))?.value;
  if (!value) return true;
  if (construction === "Half Wig") return /\bhalf\s*wig\b/i.test(value);
  if (construction === "U-Part Wig") return /^U[- ]?Part(?:\s*Wig)?$/i.test(value);
  if (construction === "V-Part Wig") return /^V[- ]?Part(?:\s*Wig)?$/i.test(value);
  return /^(?:U\s*\/\s*V[- ]?Part|U[- ]?Part|V[- ]?Part)(?:\s*Wig)?$/i.test(value);
}

function ProductNotFound() {
  const { text } = useSiteContent();
  return (
    <SiteLayout>
      <div className="container-luxe py-32 text-center space-y-4">
        <div className="eyebrow">{text("product.not-found.eyebrow", "Not found")}</div>
        <h1 className="font-serif text-4xl text-espresso">
          {text("product.not-found.title", "This piece has moved.")}
        </h1>
        <Link
          to="/shop"
          className="inline-block border-b border-cocoa pb-1 text-[0.72rem] tracking-[0.25em] uppercase text-cocoa"
        >
          Back to the shop
        </Link>
      </div>
    </SiteLayout>
  );
}
