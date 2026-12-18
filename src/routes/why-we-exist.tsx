import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/site/Layout";
import { Button } from "@/components/ui/button";
import texture from "@/assets/ex.jpg";
import { useSiteContent } from "@/lib/site-content";

export const Route = createFileRoute("/why-we-exist")({
  head: () => ({
    meta: [
      { title: "Why We Exist | MELANVÉE" },
      {
        name: "description",
        content:
          "Our purpose: textured hair that celebrates who you are, with the freedom to change your look without changing yourself.",
      },
      { property: "og:title", content: "Why We Exist | MELANVÉE" },
      {
        property: "og:description",
        content: "Your texture. Your expression. Discover the purpose behind MELANVÉE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MissionPage,
});

function MissionPage() {
  const { image } = useSiteContent();
  return (
    <SiteLayout>
      <section className="border-b border-burgundy/20 bg-cream py-7 text-burgundy md:py-9">
        <div className="container-luxe">
          <p className="mb-4 text-[11px] font-medium uppercase text-muted-foreground">
            MELANVÉE / Our purpose
          </p>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-10">
            <h1 className="font-display text-4xl leading-tight md:text-5xl">
              Why we <em className="font-serif">exist.</em>
            </h1>
            <p className="font-serif text-xl leading-snug md:text-2xl">
              Change your look. <em>Not who you are.</em>
            </p>
          </div>
        </div>
      </section>
      <section className="container-luxe py-9 md:py-12">
        <div className="grid items-start gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-4">01 / The belief</p>
            <h2 className="max-w-sm font-display text-3xl leading-tight text-burgundy md:text-4xl">
              Your texture is not something <em className="font-serif">to hide.</em>
            </h2>
            <figure className="mt-7 flex max-w-sm items-center gap-5 border-y border-border py-5">
              <img
                src={image("image.home.texture", texture)}
                alt="A close study of textured curls"
                loading="lazy"
                className="h-32 w-28 shrink-0 object-cover"
              />
              <figcaption className="font-serif text-xl italic leading-snug text-burgundy">
                Your texture.
                <br />
                Your expression.
                <br />
                Your terms.
              </figcaption>
            </figure>
          </div>
          <div className="space-y-6">
            <p className="eyebrow">02 / The purpose</p>
            <div className="space-y-5 leading-[1.8] text-foreground/80">
              <p>
                Our curls, coils and kinks are part of us. They can be familiar, expressive,
                unpredictable and beautiful, sometimes all at once. Choosing a different hairstyle
                should never mean leaving that part of yourself behind.
              </p>
              <p>
                MELANVÉE exists for women who want more choice in how they wear their hair. More
                length, a fuller shape, a new look, or a protective style while their own hair
                rests. Hair that works with their texture, rather than asking them to change it.
              </p>
              <p>
                Through U/V part wigs, half wigs, crochet hair and bundles, we make room for
                different textures and different ways of being yourself. Whether you wear your
                natural hair every day or are finding your way back to it, you belong here.
              </p>
              <p>
                Our purpose is simple: to help you enjoy your texture and explore your style, on
                your own terms. Not to tell you what beauty should look like, but to celebrate what
                it looks like on you.
              </p>
            </div>
            <Button asChild variant="link" className="h-auto p-0 text-burgundy">
              <Link to="/about">
                Our story <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-cream py-10 md:py-12">
        <div className="container-luxe flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-3xl font-serif text-3xl leading-snug text-burgundy md:text-4xl">
            The texture you love.
            <br />
            <em>The freedom to wear it your way.</em>
          </p>
          <Button asChild className="h-12 shrink-0 rounded-none px-8">
            <Link to="/shop" search={{ view: "texture" }}>
              Find your texture <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
