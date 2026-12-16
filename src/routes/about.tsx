import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Layout";
import founder from "@/assets/own.jpg";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story | MELANVÉE" },
      {
        name: "description",
        content:
          "The story behind Melanvée, textured hair made so women of colour can wear their own textures, beautifully blended.",
      },
      { property: "og:title", content: "Our Story | MELANVÉE" },
      {
        property: "og:description",
        content: "Why Becca started Melanvée: textured hair that looks like the hair we grow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { image } = useSiteContent();
  return (
    <SiteLayout>
      <section className="bg-cream py-10 md:py-14">
        <div className="container-luxe">
          <p className="eyebrow mb-5">MELANVÉE / A letter from Becca</p>
          <div className="grid items-end gap-6 border-b border-burgundy/20 pb-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
            <h1 className="font-display text-6xl leading-none text-burgundy md:text-8xl">
              Our story<span className="text-blush">.</span>
            </h1>
            <h2 className="max-w-md font-serif text-3xl leading-snug text-burgundy md:text-4xl">
              The perfect hair.
              <br />
              <em>The perfect mission.</em>
            </h2>
          </div>
        </div>
      </section>
      <section className="container-luxe grid items-start gap-8 py-10 md:py-14 lg:grid-cols-[320px_minmax(0,680px)] lg:justify-center lg:gap-16">
        <figure className="mx-auto w-full max-w-xs lg:sticky lg:top-32">
          <div className="aspect-[4/5] overflow-hidden bg-sand">
            <img
              src={image("image.about.founder", founder)}
              alt="Portrait accompanying Becca’s founder letter"
              width={1200}
              height={1400}
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="mt-4 border-t border-border pt-3 text-sm text-burgundy">
            Becca <span className="text-muted-foreground">/ CEO &amp; Founder</span>
          </figcaption>
        </figure>
        <article className="space-y-6">
          <div className="eyebrow">The intention behind MELANVÉE</div>
          <h2 className="max-w-xl font-display text-4xl leading-tight text-burgundy md:text-5xl">
            It all started with <em className="font-serif">women like you</em>
          </h2>
          <div className="space-y-5 text-foreground/80 leading-[1.8]">
            <p>
              As more women began embracing their natural hair, one thing became clear to me: we
              wanted choices that celebrated our texture, not styles that made us feel we had to
              hide it. Our curls and kinks deserved to be seen as beautiful, just as they are.
            </p>
            <p>
              I wanted to create a way for women to explore protective styles without feeling they
              had to straighten or chemically change their own hair to fit in. I imagined a
              collection that reflected the textures we recognise in ourselves, hair that would
              celebrate, not conceal, our unique beauty.
            </p>
            <p>
              That is the intention behind MELANVÉE. U/V part wigs and half wigs that blend with
              your own leave-out, alongside crochet hair and bundles that give you different ways to
              wear the textures you love. A change in length, a different shape, a new mood, while
              still looking and feeling like you.
            </p>
            <p>
              Being natural does not mean being one thing. You can love your own hair and still want
              to change your look. You can choose a protective style and still want your texture to
              show. MELANVÉE is here to make room for all of that expression.
            </p>
            <p className="border-l-2 border-burgundy py-2 pl-5 font-serif text-2xl text-burgundy md:text-3xl">
              <strong className="block font-semibold leading-snug">
                Through all that we do as a brand,
                <br />
                our promise is to always champion
                <br />
                the boundless beauty in that expression.
              </strong>
            </p>
            <p>
              Thank you for being part of this story. I hope every piece you wear gives you the
              freedom to feel more like yourself.
            </p>
            <p className="font-serif italic text-burgundy text-2xl pt-2">
              From Becca
              <br />
              <span className="text-lg">CEO &amp; Founder of Melanvee</span>
            </p>
          </div>
        </article>
      </section>
      <section className="border-y border-border bg-burgundy py-10 text-center text-cream md:py-12">
        <div className="container-luxe">
          <h2 className="font-serif text-3xl md:text-4xl">Your texture. Your next chapter.</h2>
          <Button asChild variant="secondary" className="mt-8 rounded-none px-8">
            <Link to="/shop">
              Shop textured hair <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
