import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Layout";
import { NewsletterSignup } from "@/components/site/NewsletterSignup";
import { useCart } from "@/lib/cart";
import { getProductImage, getProducts, getStartingPrice, type ShopifyProduct } from "@/lib/shopify";
import { Price } from "@/lib/currency";
import {
  Gem,
  Star,
  Plus,
  ChevronDown,
  ArrowRight,
  Play,
  Pause,
  Leaf,
  Truck,
  Droplets,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import hero from "@/assets/3AAB18E63E27A2827D03-IMG_7567.png";
import colUpart from "@/assets/ex.jpg";
import colTextured from "@/assets/447469336440_s_whatsapp_net-3A4346D5CBCAB552BB15.jpg";
import colPonytail from "@/assets/447469336440_s_whatsapp_net-3AEEFEA318EDF69D9568.jpg";
import communityVideo1 from "@/assets/5.mp4";
import communityVideo2 from "@/assets/community-video-2.mp4";
import communityVideo3 from "@/assets/community-video-3.mp4";
import communityVideo4 from "@/assets/community-video-4.mp4";
import communityVideo5 from "@/assets/community-video-5.mp4";
import communityVideo6 from "@/assets/1.mp4";
import communityVideo7 from "@/assets/2.mp4";
import communityVideo8 from "@/assets/3.mp4";
import communityPoster1 from "@/assets/community-poster-1.jpg";
import communityPoster2 from "@/assets/community-poster-2.jpg";
import communityPoster3 from "@/assets/community-poster-3.jpg";
import communityPoster4 from "@/assets/community-poster-4.jpg";
import communityPoster5 from "@/assets/community-poster-5.jpg";
import communityPoster6 from "@/assets/community-poster-6.jpg";
import communityPoster7 from "@/assets/community-poster-7.jpg";
import communityPoster8 from "@/assets/community-poster-8.jpg";
import colBundles from "@/assets/bundles.jpg";
import whyMelanveeImage from "@/assets/447469336440_s_whatsapp_net-3AC301E2DD5370445665.jpg";
import clipTextured from "@/assets/3AAB18E63E27A2827D03-IMG_7567.png";
import col4c from "@/assets/447469336440_s_whatsapp_net-3A2D747321F0F647FBB7.jpg";
import textureCloseup from "@/assets/texture-closeup.jpg";
import ugc1 from "@/assets/muse.jpg";
import ugc2 from "@/assets/muse3.jpg";
import ugc3 from "@/assets/447469336440_s_whatsapp_net-3A3F17458458626B0C41.jpg";
import ugc4 from "@/assets/447469336440_s_whatsapp_net-3A68E592FDACAE68CB1E.jpg";
import ugc5 from "@/assets/447469336440_s_whatsapp_net-3A81FCBA5506D712999E.jpg";
import ugc6 from "@/assets/447469336440_s_whatsapp_net-3AC6C4FEC0508828BDFA.jpg";
import ugc7 from "@/assets/447469336440_s_whatsapp_net-3AD99101F96F3F5725AA.jpg";
import ugc8 from "@/assets/447469336440_s_whatsapp_net-3A2423DCD04F271ECD7D.jpg";
import ugc9 from "@/assets/447469336440_s_whatsapp_net-3A78E5F12B757DFC898A.jpg";
import { TextureFilm } from "@/components/site/TextureFilm";
import { Button } from "@/components/ui/button";
import { HAIR_QUANTITIES } from "@/lib/hair-quantity";
import { useSiteContent } from "@/lib/site-content";
import { getQuickAddVariant, isKinkyCurlCrochetPackProduct } from "@/lib/quick-add-variant";
import { visibleCatalog } from "@/lib/storefront-presentation";
import { cleanProductTitle, getProductCardDescriptor } from "@/lib/storefront-products";
import { storefrontCopy } from "@/lib/storefront-copy";

export const Route = createFileRoute("/")({
  loader: async () => {
    const products = await getProducts(50);
    const crochetProducts = visibleCatalog(products);
    const crochetProduct =
      crochetProducts.find(
        (product) =>
          /(?:kinky curl|burmese curly).*crochet/i.test(product.title) && getProductImage(product),
      ) ??
      crochetProducts.find((product) => /crochet/i.test(product.title) && getProductImage(product));
    const crochetImage = crochetProduct ? getProductImage(crochetProduct) : undefined;

    return { products, crochetImage };
  },
  head: () => ({
    meta: [
      { title: "MELANVÉE | Made to feel like yours" },
      {
        name: "description",
        content:
          "Textured U/V part wigs, half wigs, crochet hair and bundles made to blend with your natural hair.",
      },
      { property: "og:title", content: "MELANVÉE | Made to feel like yours" },
      {
        property: "og:description",
        content:
          "Textured hair made to blend with your own, U/V part wigs, half wigs, crochet and bundles.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HomePage,
});

const BESTSELLER_NAMES = [
  { name: "Kimi Coil", match: ["kimi coil", "kimi curl"] },
  { name: "Kinky Curl Crochet Human Hair", match: ["kinky curl crochet", "kinky curl crotchet"] },
  { name: "Zuri Kinky Straight", match: ["zuri kinky straight", "zuri"] },
  { name: "Coco Curl", match: ["coco curl"] },
];

function HomePage() {
  const loaded = Route.useLoaderData();
  const products = visibleCatalog(loaded.products);
  const bestsellers = BESTSELLER_NAMES.map((b) => ({
    name: b.name,
    product: products.find((p) => b.match.some((m) => p.title.toLowerCase().includes(m))),
  }));

  return (
    <SiteLayout>
      <div className="home-editorial">
        <Hero />
        <Collections crochetImage={loaded.crochetImage} />
        <ValueProps />
        <Bestsellers items={bestsellers} />
        <CommunityFilms />
        <PerfectionPersonified product={bestsellers[0]?.product} />
        <MuseStrip />
        <Marquee />
        <WhyMelanvee />
        <Testimonials />
        <HowItWorks />
        <FAQSection />
        <Promises />
        <Newsletter />
      </div>
    </SiteLayout>
  );
}

/* -------------------- HERO -------------------- */
function Hero() {
  const { image } = useSiteContent();
  return (
    <>
      <section
        className="film-opening relative isolate overflow-hidden bg-burgundy-deep"
        aria-label="MELANVÉE film"
      >
        <TextureFilm poster={image("image.home.hero", hero)} />
      </section>
      <section className="bg-cream text-burgundy-deep">
        <div className="container-luxe grid gap-6 py-9 md:grid-cols-[1.25fr_0.75fr] md:items-end md:gap-16 md:py-12">
          <div>
            <h1 className="sr-only">MELANVÉE | textured hair, considered differently</h1>
            <p className="eyebrow mb-4">Textured hair, considered differently.</p>
            <h2 className="font-display text-4xl leading-[1.12] text-balance md:text-5xl">
              The texture you love.
              <br />
              <em className="font-serif">The freedom to wear it your way.</em>
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-sm leading-relaxed text-burgundy-deep/80">
              Discover textured wigs, crochet hair and bundles designed for natural-looking blends
              and more freedom in your hair routine.
            </p>
            <Button asChild className="mt-6 h-12 rounded-none px-7 text-xs uppercase">
              <Link to="/shop">
                Shop textured hair <ArrowRight size={16} />
              </Link>
            </Button>
            <Link
              to="/shop"
              search={{ view: "style" }}
              className="mt-4 flex items-center gap-2 text-xs text-burgundy underline-offset-4 hover:underline"
            >
              Not sure where to start? Find your style <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* -------------------- FILM (video slot) -------------------- */
function FilmSection() {
  const { text, image } = useSiteContent();
  const videoUrl = text("home.film.url", "");
  return (
    <section className="container-luxe py-12 md:py-16">
      <div className="mb-10 text-center">
        <div className="eyebrow mb-3">The Film</div>
        <h2 className="font-serif text-4xl text-espresso md:text-5xl">See it move.</h2>
      </div>
      <div className="relative mx-auto aspect-[4/5] max-w-5xl overflow-hidden bg-burgundy-deep md:aspect-[21/9]">
        {videoUrl ? (
          <video
            src={videoUrl}
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <>
            <img
              src={image("image.home.texture", textureCloseup)}
              alt="Melanvée curls in motion"
              loading="lazy"
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-cream">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-cream/70">
                <Play size={20} className="ml-1" />
              </span>
              <span className="text-[0.65rem] uppercase tracking-[0.3em]">Coming soon</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* -------------------- MARQUEE -------------------- */
function Marquee() {
  const items = [
    "U/V part · half wigs · crochet · bundles",
    "Textures that blend with yours",
    "100% raw textured hair",
    "Beginner friendly",
    "Complimentary shipping over £100",
    "Klarna · Clearpay · Apple Pay",
  ];
  return (
    <div className="bg-espresso text-cream py-4 overflow-hidden border-y border-cocoa/40">
      <div className="flex marquee whitespace-nowrap gap-12 text-[0.7rem] tracking-[0.3em] uppercase">
        {[...items, ...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-12">
            {t}
            <span className="text-blush/60">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------- VALUE PROPS -------------------- */
function ValueProps() {
  const { text } = useSiteContent();
  const props = [
    {
      t: text("home.value.1.title", "Natural-looking blends"),
      d: text(
        "home.value.1.description",
        "Textures matched to real hair, so the blend with your leave-out looks like you.",
      ),
    },
    {
      t: text("home.value.2.title", "Your texture, honoured"),
      d: text(
        "home.value.2.description",
        "Kinky, coily, curly and bouncy patterns that reflect the hair we actually grow.",
      ),
    },
    {
      t: text("home.value.3.title", "Beginner friendly"),
      d: text(
        "home.value.3.description",
        "Simple constructions, U/V part, half wig, crochet and bundles, easy to learn and wear.",
      ),
    },
    {
      t: text("home.value.5.title", "Freedom to switch"),
      d: text(
        "home.value.5.description",
        "Wear it curly, stretched or straightened, style it your way, week to week.",
      ),
    },
    {
      t: text("home.value.6.title", "Made with care"),
      d: text(
        "home.value.6.description",
        "Every piece is checked by us before it leaves, so what arrives is what you saw.",
      ),
    },
  ];
  return (
    <section className="border-y border-burgundy/15 bg-ivory">
      <div className="container-luxe grid gap-7 py-9 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:py-12">
        <div className="md:pt-2">
          <p className="eyebrow mb-4">Why it's different</p>
          <h2 className="max-w-sm font-display text-3xl leading-tight text-burgundy md:text-4xl">
            Made with intention,
            <br />
            <em className="font-serif">down to the strand.</em>
          </h2>
          <Link
            to="/why-we-exist"
            className="mt-6 inline-flex items-center gap-2 border-b border-burgundy/40 pb-1 text-xs font-medium text-burgundy"
          >
            Discover our purpose <ArrowRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-burgundy/15">
          {props.map(({ t, d }, index) => (
            <div
              key={t}
              className="grid grid-cols-[1.5rem_1fr] gap-3 py-4 first:pt-0 md:grid-cols-[1.5rem_0.85fr_1.15fr] md:gap-5 md:first:pt-4"
            >
              <span className="pt-1 text-[10px] font-medium text-muted-foreground">
                0{index + 1}
              </span>
              <h3 className="font-serif text-2xl leading-tight text-burgundy">{t}</h3>
              <p className="col-start-2 text-sm leading-relaxed text-muted-foreground md:col-start-auto">
                {d}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------- COLLECTIONS -------------------- */
const HOME_COLLECTIONS: {
  title: string;
  group: string;
  note: string;
  img: string;
  comingSoon?: boolean;
}[] = [
  { title: "U/V Part Wigs", group: "u-v-part-wigs", note: "Seamless leave-out", img: colTextured },
  { title: "Half Wigs", group: "half-wigs", note: "Half the install", img: colUpart },
  {
    title: "Crochet Hair",
    group: "crochet",
    note: "Made for crochet installs",
    img: textureCloseup,
  },
  {
    title: "4C Edges Wigs",
    group: "4c-edges-wigs",
    note: "Edges that match yours",
    img: colPonytail,
    comingSoon: true,
  },
  { title: "Bundles", group: "bundles", note: "Raw textured weft", img: colBundles },
  { title: "Clip-Ins", group: "clip-ins", note: "Texture, added your way", img: col4c },
];

function Collections({ crochetImage }: { crochetImage?: string }) {
  return (
    <section className="bg-cream py-10 md:py-14">
      <div className="container-luxe">
        <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="eyebrow">The collections</div>
          <h2 className="font-serif text-4xl md:text-5xl text-espresso text-balance">
            Find your kind of hair.
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-6">
          {HOME_COLLECTIONS.map((c) => {
            const content = (
              <>
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <img
                    src={c.title === "Crochet Hair" ? (crochetImage ?? c.img) : c.img}
                    alt={c.title}
                    loading="lazy"
                    width={1000}
                    height={1300}
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                  {c.comingSoon && (
                    <span className="absolute inset-x-3 bottom-3 bg-ivory/95 px-2 py-2 text-center text-[0.65rem] font-medium uppercase text-burgundy">
                      Coming soon
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between pt-4">
                  <div>
                    <h3 className="font-serif text-lg text-espresso md:text-xl">{c.title}</h3>
                    <p className="text-xs text-muted-foreground">{c.note}</p>
                  </div>
                  {!c.comingSoon && (
                    <Plus
                      size={16}
                      className="text-cocoa transition-transform duration-500 group-hover:rotate-90"
                    />
                  )}
                </div>
              </>
            );

            return c.comingSoon ? (
              <div key={c.title} aria-label={`${c.title}, coming soon`}>
                {content}
              </div>
            ) : (
              <Link
                to="/shop"
                search={{ view: "style", group: c.group }}
                key={c.title}
                className="group block"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------- BESTSELLERS -------------------- */
function Bestsellers({
  items,
}: {
  items: { name: string; product: ShopifyProduct | undefined }[];
}) {
  const { text } = useSiteContent();
  const { add } = useCart();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);

  async function quickAdd(product: ShopifyProduct) {
    const variant = getQuickAddVariant(product);
    if (!variant) return;
    setAddingId(product.id);
    setErrorId(null);
    try {
      await add(variant.id);
      setAddedId(product.id);
      window.setTimeout(() => setAddedId(null), 1800);
    } catch (error) {
      console.error("[shopify] Could not quick-add product:", error);
      setErrorId(product.id);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <section className="container-luxe py-12 md:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="eyebrow mb-3">{text("home.bestsellers.eyebrow", "Bestsellers")}</div>
          <h2 className="font-serif text-4xl md:text-5xl text-espresso max-w-xl text-balance">
            {text("home.bestsellers.title", "Quietly loved. Constantly re-ordered.")}
          </h2>
        </div>
        <Link
          to="/shop"
          className="text-[0.72rem] tracking-[0.25em] uppercase text-cocoa border-b border-cocoa pb-1 self-start md:self-auto hover:text-espresso"
        >
          Shop bestsellers
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {items.filter((item): item is { name: string; product: ShopifyProduct } => Boolean(item.product)).map(({ name, product }) => (
            <ProductCard
              key={name}
              product={product}
              adding={addingId === product.id}
              added={addedId === product.id}
              error={errorId === product.id}
              onQuickAdd={() => void quickAdd(product)}
            />
        ))}
      </div>
    </section>
  );
}

function ProductCard({
  product,
  adding,
  added,
  error,
  onQuickAdd,
}: {
  product: ShopifyProduct;
  adding: boolean;
  added: boolean;
  error: boolean;
  onQuickAdd: () => void;
}) {
  const variant = getQuickAddVariant(product);
  const isKinkyCurlCrochetPack = isKinkyCurlCrochetPackProduct(product);
  const hasAvailableVariant = product.variants.edges.some(({ node }) => node.availableForSale);
  const hasLengthOption = product.options.some((option) =>
    /length|size|pack|weight/i.test(option.name),
  );

  return (
    <div className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link to="/shop/$slug" params={{ slug: product.handle }} className="block h-full">
          {getProductImage(product) ? (
            <img
              src={getProductImage(product)}
              alt={cleanProductTitle(product.title)}
              loading="lazy"
              width={1000}
              height={1300}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Photos coming soon
            </div>
          )}
        </Link>
        {product.tags[0] && !/^(?:style|length|title|color|colour)$/i.test(product.tags[0].trim()) && (
          <span className="absolute top-3 left-3 bg-ivory/90 backdrop-blur px-3 py-1 text-[0.6rem] tracking-[0.2em] uppercase text-cocoa">
            {storefrontCopy(product.tags[0])}
          </span>
        )}
        <Button
          type="button"
          onClick={onQuickAdd}
          disabled={!variant || adding}
          className="absolute inset-x-3 bottom-3 h-10 rounded-none bg-cocoa text-cream text-[0.65rem] uppercase transition-all duration-300 hover:bg-espresso disabled:opacity-60 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        >
          {adding
            ? "Adding…"
            : added
              ? "Added"
              : variant
                ? isKinkyCurlCrochetPack
                  ? "20 INCH (4 PACK/200G)"
                  : "Quick add"
                : hasAvailableVariant && hasLengthOption
                  ? "Choose length"
                  : "Sold out"}
        </Button>
      </div>
      <div className="pt-4 space-y-1">
        <Link to="/shop/$slug" params={{ slug: product.handle }} className="block">
          <h3 className="font-serif text-lg text-espresso">{cleanProductTitle(storefrontCopy(product.title))}</h3>
        </Link>
        <p className="text-sm text-muted-foreground">{getProductCardDescriptor(product.title, product.productType)}</p>
        <p className="text-sm text-espresso">From <Price gbp={getStartingPrice(product)} /></p>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            Couldn’t add to bag. Try again.
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------- WHY MELANVÉE -------------------- */
function WhyMelanvee() {
  const { text, image } = useSiteContent();
  return (
    <section className="bg-cocoa text-cream py-12 md:py-16 relative overflow-hidden">
      <div className="container-luxe grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={whyMelanveeImage}
            alt="Close-up of natural curls"
            loading="lazy"
            width={1200}
            height={1500}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-8">
          <div className="eyebrow text-blush">{text("home.why.eyebrow", "Why Melanvée")}</div>
          <h2 className="font-serif text-4xl md:text-6xl leading-[1.05] text-balance">
            {text("home.why.title", "Hair that feels like you wrote it.")}
          </h2>
          <p className="text-cream/80 text-lg leading-relaxed max-w-lg">
            Growing up, she witnessed firsthand how hair could transform not just how a woman
            looked, but how she felt. The confidence that came with beautiful hair, the way it could
            light up a room. What started as a passion project has grown into Melanvée, a name
            trusted by thousands of women across the globe for premium, ethically sourced luxury
            hair.
          </p>
          <ul className="space-y-3 text-cream/85">
            {[
              "Realism, blended to disappear at the hairline",
              "Softness, feather-light, breathable, comfortable for hours",
              "Confidence, quiet luxury you wear, not perform",
            ].map((s) => (
              <li key={s} className="flex gap-3 text-sm">
                <span className="text-blush">✦</span> {s}
              </li>
            ))}
          </ul>
          <Link
            to="/about"
            className="inline-block border-b border-cream pb-1 text-[0.72rem] tracking-[0.25em] uppercase hover:text-blush hover:border-blush transition"
          >
            Read our story
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------- COMMUNITY FILMS -------------------- */
function CommunityFilms() {
  const track = useRef<HTMLDivElement>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [autoScrollPaused, setAutoScrollPaused] = useState(false);
  const [pointerOverTrack, setPointerOverTrack] = useState(false);
  const showNext = useCallback(() => {
    if (track.current) advanceCommunitySlider(track.current);
  }, []);
  const films = [
    { src: communityVideo6, poster: communityPoster6 },
    { src: communityVideo7, poster: communityPoster7 },
    { src: communityVideo8, poster: communityPoster8 },
    { src: communityVideo1, poster: communityPoster1 },
    { src: communityVideo2, poster: communityPoster2 },
    { src: communityVideo3, poster: communityPoster3 },
    { src: communityVideo4, poster: communityPoster4 },
    { src: communityVideo5, poster: communityPoster5 },
  ];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const updateMotionPreference = () => setMotionAllowed(preference.matches);
    updateMotionPreference();
    preference.addEventListener("change", updateMotionPreference);
    return () => preference.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (!motionAllowed || autoScrollPaused || pointerOverTrack) return;
    const timer = window.setInterval(showNext, 3000);
    return () => window.clearInterval(timer);
  }, [autoScrollPaused, motionAllowed, pointerOverTrack, showNext]);

  return (
    <section className="bg-cream py-10 md:py-14">
      <div className="container-luxe mx-auto max-w-3xl space-y-4 text-center">
        <div className="eyebrow">The community</div>
        <h2 className="font-serif text-4xl text-espresso text-balance md:text-5xl">
          Join Thousands of Melanvée Women Worldwide
        </h2>
        <p className="text-muted-foreground">
          Tag us on Instagram &amp; TikTok for a chance to be featured.
        </p>
        <div className="flex justify-center gap-4 text-[0.7rem] uppercase tracking-[0.25em]">
          <a
            href="https://instagram.com/melanveeofficial"
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-cocoa pb-1 text-cocoa"
          >
            Instagram
          </a>
          <a
            href="https://tiktok.com/@melanvee"
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-cocoa pb-1 text-cocoa"
          >
            TikTok
          </a>
        </div>
      </div>
      <div className="relative mt-8">
        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:gap-5 md:px-10"
          aria-label="Community videos, swipe left to see more"
          onMouseEnter={() => setPointerOverTrack(true)}
          onMouseLeave={() => setPointerOverTrack(false)}
          onPointerDown={() => setAutoScrollPaused(true)}
        >
          {[...films, ...films].map(({ src, poster }, index) => (
            <CommunityFilmCard
              key={`${src}-${index}`}
              src={src}
              poster={poster}
              motionAllowed={motionAllowed}
              ariaHidden={index >= films.length}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setAutoScrollPaused(true);
            showNext();
          }}
          aria-label="Show more community videos"
          className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cocoa/20 bg-ivory/95 text-burgundy shadow-lg transition-colors hover:bg-burgundy hover:text-cream md:right-6"
        >
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-4 flex items-center justify-center gap-5">
        <p className="flex items-center gap-2 text-center text-xs font-medium uppercase text-cocoa">
          Swipe left for more <ArrowRight size={14} aria-hidden="true" />
        </p>
        {motionAllowed && (
          <button
            type="button"
            onClick={() => setAutoScrollPaused((paused) => !paused)}
            aria-label={
              autoScrollPaused
                ? "Resume automatic video scrolling"
                : "Pause automatic video scrolling"
            }
            className="inline-flex items-center gap-2 text-xs font-medium uppercase text-cocoa underline underline-offset-4"
          >
            {autoScrollPaused ? (
              <Play size={13} aria-hidden="true" />
            ) : (
              <Pause size={13} aria-hidden="true" />
            )}
            {autoScrollPaused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </section>
  );
}

function CommunityFilmCard({
  src,
  poster,
  motionAllowed,
  ariaHidden = false,
}: {
  src: string;
  poster: string;
  motionAllowed: boolean;
  ariaHidden?: boolean;
}) {
  const card = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!motionAllowed) return;
    const element = card.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), {
      rootMargin: "200px",
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [motionAllowed]);

  return (
    <div
      ref={card}
      aria-hidden={ariaHidden}
      className="relative aspect-[9/16] w-56 shrink-0 snap-center overflow-hidden bg-burgundy-deep md:w-72"
    >
      <img
        src={poster}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {motionAllowed && nearViewport && (
        <video
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onLoadedData={() => setVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

function advanceCommunitySlider(track: HTMLDivElement) {
  const firstCard = track.firstElementChild;
  if (!(firstCard instanceof HTMLElement)) return;
  const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
  const distance = firstCard.getBoundingClientRect().width + gap;
  const maxScroll = track.scrollWidth - track.clientWidth;

  if (maxScroll <= 0 || track.scrollLeft + distance > maxScroll + 1) {
    track.scrollTo({ left: 0, behavior: "smooth" });
  } else {
    track.scrollBy({ left: distance, behavior: "smooth" });
  }
}

/* -------------------- PERFECTION PERSONIFIED -------------------- */
function PerfectionPersonified({ product }: { product: ShopifyProduct | undefined }) {
  const img = (product && getProductImage(product)) || ugc2;
  return (
    <section className="container-luxe grid items-center gap-12 py-12 md:grid-cols-2 md:py-16">
      <div className="aspect-[4/5] overflow-hidden bg-sand">
        <img src={img} alt="Kimi Coil" loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="space-y-6">
        <div className="eyebrow">Kimi Coil</div>
        <h2 className="font-serif text-5xl leading-[1.05] text-espresso md:text-6xl">
          Perfection personified.
        </h2>
        <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
          Soft, defined curls that move like your own, the texture everyone asks about, and no one
          can tell apart.
        </p>
        <Button
          asChild
          className="h-12 rounded-none bg-burgundy px-8 text-xs uppercase text-cream hover:bg-burgundy-light"
        >
          <Link to="/shop/$slug" params={{ slug: product?.handle ?? "kimi-coil" }}>
            Check now <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}

/* -------------------- MUSE STRIP -------------------- */
function MuseStrip() {
  const { image } = useSiteContent();
  return (
    <section className="py-12 md:py-16">
      <div className="mb-8 text-center">
        <h2 className="font-serif text-4xl text-espresso md:text-5xl">#MelanveeDoesItBetter</h2>
      </div>
      <div className="overflow-hidden">
        <div className="marquee flex w-max gap-3 md:gap-5">
          {[...Array(4)]
            .flatMap(() => [
              image("image.home.customer.1", ugc1),
              image("image.home.customer.2", ugc2),
              image("image.home.customer.3", ugc3),
              image("image.home.customer.4", ugc4),
              image("image.home.customer.5", ugc5),
              image("image.home.customer.6", ugc6),
              image("image.home.customer.7", ugc7),
              image("image.home.customer.8", ugc8),
              image("image.home.customer.9", ugc9),
            ])
            .map((src, i) => (
              <div
                key={i}
                className="relative aspect-[3/4] w-48 shrink-0 overflow-hidden bg-sand md:w-72"
              >
                <img
                  src={src}
                  alt="Customer wearing Melanvée"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------- PROMISES -------------------- */
const PROMISES = [
  {
    icon: Gem,
    t: "100% Human Hair",
    d: "Only the finest, ethically sourced virgin hair. 100% natural human hair.",
  },
  {
    icon: Truck,
    t: "Fast and Reliable Delivery",
    d: "From our shelves to your crown, speedy worldwide shipping you can count on.",
  },
  { icon: Leaf, t: "Eco Friendly Packaging", d: "All packaging is recyclable and eco conscious." },
  {
    icon: Droplets,
    t: "No Harsh Chemicals",
    d: "Never chemically processed, so your hair stays soft, healthy and true to its natural texture.",
  },
];

function Promises() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  function onScroll() {
    const el = track.current;
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
  }
  function go(i: number) {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }
  return (
    <section className="bg-cream py-10 md:py-14">
      <div className="container-luxe mx-auto max-w-3xl">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {PROMISES.map(({ icon: Icon, t, d }) => (
            <div key={t} className="w-full shrink-0 snap-center space-y-4 px-4 text-center">
              <Icon strokeWidth={1.2} size={34} className="mx-auto text-cocoa" />
              <h3 className="font-serif text-3xl text-espresso md:text-4xl">{t}</h3>
              <p className="mx-auto max-w-md text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-3">
          {PROMISES.map((p, i) => (
            <button
              key={p.t}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${p.t}`}
              className={`h-2.5 rounded-full transition-all ${active === i ? "w-8 bg-cocoa" : "w-2.5 bg-cocoa/30"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------- TESTIMONIALS -------------------- */
function Testimonials() {
  const { text } = useSiteContent();
  const reviews = [
    {
      quote: text(
        "home.testimonial.1.quote",
        "I've worn it for three weeks straight and forgot it wasn't mine. The hairline blends into my actual skin.",
      ),
      name: text("home.testimonial.1.name", "Amara O."),
      style: text("home.testimonial.1.style", 'Zora Coil 22"'),
    },
    {
      quote: text(
        "home.testimonial.2.quote",
        "Genuinely the softest unit I've ever owned. I cried a little. No notes.",
      ),
      name: text("home.testimonial.2.name", "Joelle K."),
      style: text("home.testimonial.2.style", "Kimi Coil"),
    },
    {
      quote: text(
        "home.testimonial.3.quote",
        "Installed it in 4 minutes before a meeting. People kept asking what I changed.",
      ),
      name: text("home.testimonial.3.name", "Bisi A."),
      style: text("home.testimonial.3.style", "Coco Curl"),
    },
  ];
  return (
    <section className="container-luxe py-12 md:py-16">
      <div className="grid md:grid-cols-3 gap-10 md:gap-16">
        {reviews.map((r) => (
          <figure key={r.name} className="space-y-6">
            <div className="text-cocoa flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={12} className="fill-cocoa" />
              ))}
            </div>
            <blockquote className="font-serif text-2xl md:text-[1.6rem] leading-snug text-espresso italic text-balance">
              "{r.quote}"
            </blockquote>
            <figcaption className="text-sm text-muted-foreground">
              <span className="text-cocoa font-medium not-italic">{r.name}</span> · {r.style}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* -------------------- HOW IT WORKS -------------------- */
function HowItWorks() {
  const { text } = useSiteContent();
  const steps = [
    [
      "01",
      text("home.how-it-works.step1.title", "Choose your texture"),
      text(
        "home.how-it-works.step1.description",
        "Match her natural pattern or try something new, coily, curly, wavy, sleek.",
      ),
    ],
    [
      "02",
      text("home.how-it-works.step2.title", "Blend with your leave-out"),
      text(
        "home.how-it-works.step2.description",
        "Leave out a little of your own hair and blend it with the texture you chose.",
      ),
    ],
    [
      "03",
      text("home.how-it-works.step3.title", "Blend naturally"),
      text(
        "home.how-it-works.step3.description",
        "Because the texture matches yours, the finish looks like your own hair.",
      ),
    ],
    [
      "04",
      text("home.how-it-works.step4.title", "Go."),
      text(
        "home.how-it-works.step4.description",
        "Wear her to work, the gym, the wedding, the weekend. Repeat.",
      ),
    ],
  ];
  return (
    <section className="bg-espresso text-cream py-12 md:py-16">
      <div className="container-luxe">
        <div className="text-center mb-8 space-y-4">
          <div className="eyebrow text-blush">
            {text("home.how-it-works.eyebrow", "How it works")}
          </div>
          <h2 className="font-serif text-4xl md:text-5xl text-balance">
            {text("home.how-it-works.title", "Four quiet steps. One you.")}
          </h2>
        </div>
        <div className="grid md:grid-cols-4 gap-10 md:gap-6">
          {steps.map(([n, t, d]) => (
            <div
              key={n}
              className="space-y-4 md:border-l md:first:border-l-0 md:border-cream/15 md:pl-6"
            >
              <div className="font-serif text-5xl text-blush">{n}</div>
              <h3 className="font-serif text-xl">{t}</h3>
              <p className="text-cream/70 text-sm leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------- FAQ -------------------- */
function FAQSection() {
  const { text } = useSiteContent();
  const faqs = Array.from({ length: 6 }, (_, index) => {
    const number = index + 1;
    return [text(`home.faq.q${number}`, ""), text(`home.faq.a${number}`, "")] as [string, string];
  })
    .filter(([question]) => question)
    .map(
      ([question, answer]) =>
        [
          question,
          /packs|bundles/i.test(question)
            ? `For crochet hair, choose ${HAIR_QUANTITIES.crochet.standard} packs, or ${HAIR_QUANTITIES.crochet.extra} for extra fullness. For bundles, choose ${HAIR_QUANTITIES.bundles.standard} or ${HAIR_QUANTITIES.bundles.extra}.`
            : answer,
        ] as [string, string],
    );
  return (
    <section className="container-luxe py-12 md:py-16">
      <div className="grid md:grid-cols-3 gap-12">
        <div className="space-y-4">
          <div className="eyebrow">{text("home.faq.eyebrow", "Answered")}</div>
          <h2 className="font-serif text-4xl md:text-5xl text-espresso text-balance">
            {text("home.faq.title", "The things she always asks.")}
          </h2>
          <p className="text-muted-foreground text-sm">
            Can't find what you need? Reach our customer care team, we usually reply within an hour.
          </p>
          <Link
            to="/contact"
            className="inline-block border-b border-cocoa pb-1 text-[0.72rem] tracking-[0.25em] uppercase text-cocoa"
          >
            Talk to us
          </Link>
        </div>
        <div className="md:col-span-2 divide-y divide-border">
          {faqs.map(([q, a]) => (
            <FAQItem key={q} q={q} a={a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left gap-6"
      >
        <span className="font-serif text-lg md:text-xl text-espresso">{q}</span>
        <ChevronDown
          size={18}
          className={`text-cocoa shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ${open ? "max-h-40 mt-3 opacity-100" : "max-h-0 opacity-0"}`}
      >
        <p className="text-muted-foreground text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

/* -------------------- NEWSLETTER -------------------- */
function Newsletter() {
  const { text } = useSiteContent();
  return (
    <section className="bg-blush/40 py-12 md:py-16">
      <div className="container-luxe text-center max-w-2xl mx-auto space-y-6">
        <div className="eyebrow">The List</div>
        <h2 className="font-serif text-4xl md:text-5xl text-espresso text-balance">
          {text("home.newsletter.title", "Join the Melanvée community.")}
        </h2>
        <p className="text-muted-foreground">
          {storefrontCopy(text(
            "home.newsletter.description",
            "Restock alerts, early access to drops, and 10% off your first order.",
          ))}
        </p>
        <NewsletterSignup
          className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
          inputClassName="flex-1 bg-ivory border border-cocoa/20 px-5 py-4 text-sm focus:outline-none focus:border-cocoa"
          buttonClassName="bg-cocoa text-cream px-8 py-4 text-[0.7rem] tracking-[0.28em] uppercase hover:bg-espresso transition disabled:opacity-50"
          buttonLabel="Join us"
        />
      </div>
    </section>
  );
}
