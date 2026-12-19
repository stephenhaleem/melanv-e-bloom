import { useEffect, useState } from "react";
import { fetchReviews, submitReview, type Review } from "@/lib/reviews";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return initials || "C";
}

function getRelativeReviewDate(createdAt: string) {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return "";

  const elapsedDays = Math.max(0, Math.floor((Date.now() - created.getTime()) / 86_400_000));
  if (elapsedDays < 1) return "Today";
  if (elapsedDays < 7) return `${elapsedDays} day${elapsedDays === 1 ? "" : "s"} ago`;

  const weeks = Math.floor(elapsedDays / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? "" : "s"} ago`;

  const months = Math.floor(elapsedDays / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;

  const years = Math.floor(elapsedDays / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [loadError, setLoadError] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);

    fetchReviews(productId)
      .then((result) => {
        if (active) setReviews(result);
      })
      .catch((error: unknown) => {
        console.error("[reviews] Could not load reviews:", error);
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const photos = formData
      .getAll("photos")
      .filter((file): file is File => file instanceof File && file.size > 0);
    const videos = formData
      .getAll("videos")
      .filter((file): file is File => file instanceof File && file.size > 0);

    try {
      const review = await submitReview({
        productId,
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        rating: Number(formData.get("rating")),
        title: String(formData.get("title") ?? ""),
        body: String(formData.get("body") ?? ""),
        photos,
        videos,
      });
      setReviews((current) => [review, ...current]);
      form.reset();
      setStatus("success");
    } catch (error) {
      console.error("[reviews] Could not submit review:", error);
      setStatus("error");
    }
  }

  return (
    <section className="container-luxe py-16 md:py-20 border-t border-border">
      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <div className="eyebrow">Customer notes</div>
          <h2 className="font-serif text-3xl text-espresso mt-2">Worn and loved.</h2>
          {loading && <p className="text-sm text-muted-foreground mt-6">Loading reviews…</p>}
          {loadError && (
            <p className="text-sm text-destructive mt-6">
              Reviews could not be loaded. Please refresh and try again.
            </p>
          )}
          {!loading && !loadError && reviews.length === 0 && (
            <p className="text-sm text-muted-foreground mt-6">
              No reviews yet. Be the first to share yours.
            </p>
          )}
          <div className="space-y-6 mt-6">
            {reviews.map((review) => (
              <article key={review.id} className="border-b border-border pb-6">
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f4d9e3] text-sm font-medium text-[#9b3d55]"
                  >
                    {getInitials(review.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-medium text-[#a56d78]">
                        {review.name}
                      </h3>
                      <span className="inline-flex items-center border border-[#d6a94f] px-1.5 py-0.5 text-[0.58rem] font-medium uppercase leading-none tracking-[0.08em] text-[#b68a2d]">
                        <span aria-hidden="true" className="mr-1">✓</span>
                        Verified purchase
                      </span>
                    </div>
                    <p className="mt-1 text-[0.65rem] font-medium uppercase leading-none tracking-[0.14em] text-[#b4893c]">
                      {getRelativeReviewDate(review.createdAt)}
                    </p>
                  </div>
                </div>
                {review.title && (
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <h4 className="font-serif text-lg text-espresso">{review.title}</h4>
                    <span className="shrink-0 text-cocoa" aria-label={`${review.rating} out of 5 stars`}>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </span>
                  </div>
                )}
                {!review.title && (
                  <div className="mt-4 text-cocoa" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </div>
                )}
                <p className="text-sm text-muted-foreground mt-2">{review.body}</p>
                {(review.photoUrls.length > 0 || review.videoUrls.length > 0) && (
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {review.photoUrls.map((url) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() =>
                          setSelectedPhoto({ src: url, alt: `Photo shared by ${review.name}` })
                        }
                        aria-label={`View larger photo shared by ${review.name}`}
                        className="aspect-square overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
                      >
                        <img
                          src={url}
                          alt={`Photo shared by ${review.name}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                    {review.videoUrls.map((url) => (
                      <video key={url} src={url} controls className="aspect-square object-cover" />
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-cream p-6 md:p-8 space-y-4">
          <h3 className="font-serif text-2xl text-espresso">Leave a review</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
              Name
              <input
                name="name"
                required
                maxLength={100}
                className="w-full bg-ivory border border-border px-3 py-3 text-sm normal-case tracking-normal"
              />
            </label>
            <label className="space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
              Email (optional)
              <input
                name="email"
                type="email"
                className="w-full bg-ivory border border-border px-3 py-3 text-sm normal-case tracking-normal"
              />
            </label>
          </div>
          <label className="block space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
            Rating
            <select
              name="rating"
              required
              defaultValue="5"
              className="w-full bg-ivory border border-border px-3 py-3 text-sm normal-case tracking-normal"
            >
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} out of 5
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
            Title (optional)
            <input
              name="title"
              maxLength={120}
              className="w-full bg-ivory border border-border px-3 py-3 text-sm normal-case tracking-normal"
            />
          </label>
          <label className="block space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
            Your review
            <textarea
              name="body"
              required
              rows={4}
              maxLength={2000}
              className="w-full bg-ivory border border-border px-3 py-3 text-sm normal-case tracking-normal"
            />
          </label>
          <label className="block space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
            Photos (optional)
            <input
              name="photos"
              type="file"
              accept="image/*"
              multiple
              className="block w-full text-sm normal-case tracking-normal"
            />
          </label>
          <label className="block space-y-1 text-[0.7rem] tracking-[0.2em] uppercase text-cocoa">
            Videos (optional)
            <input
              name="videos"
              type="file"
              accept="video/mp4,video/quicktime,video/webm,video/x-m4v"
              multiple
              className="block w-full text-sm normal-case tracking-normal"
            />
          </label>
          {status === "success" && (
            <p role="status" className="text-sm text-green-800">
              Thank you, your review has been received.
            </p>
          )}
          {status === "error" && (
            <p role="alert" className="text-sm text-destructive">
              Your review could not be submitted. Please try again.
            </p>
          )}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full bg-cocoa text-cream py-4 text-[0.7rem] tracking-[0.25em] uppercase disabled:opacity-50"
          >
            {status === "submitting" ? "Submitting…" : "Submit review"}
          </button>
        </form>
      </div>
      <Dialog
        open={selectedPhoto !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedPhoto(null);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-none border-border bg-background p-6 shadow-xl">
          <DialogTitle className="sr-only">Review photo</DialogTitle>
          <DialogDescription className="sr-only">
            {selectedPhoto?.alt ?? "Enlarged customer review photo"}
          </DialogDescription>
          {selectedPhoto && (
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              className="mx-auto max-h-[calc(100dvh-8rem)] max-w-full object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
