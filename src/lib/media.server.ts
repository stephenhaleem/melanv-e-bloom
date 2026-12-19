import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKETS = ["review-photos", "review-videos", "site-media"] as const;
const TTL = 60 * 60 * 24 * 7;

/** Turns stored storage links into short-lived signed links; other URLs pass through. */
export async function signStorageUrls(urls: string[]): Promise<string[]> {
  try {
    return await Promise.all(urls.map(async (url) => {
      for (const bucket of BUCKETS) {
        let marker = `/storage/v1/object/public/${bucket}/`;
        let i = url.indexOf(marker);
        if (i === -1) { marker = `/storage/v1/object/sign/${bucket}/`; i = url.indexOf(marker); }
        if (i === -1) continue;
        const path = decodeURIComponent(url.slice(i + marker.length).split("?")[0]!);
        const { data } = await supabaseAdmin.storage.from(bucket).createSignedUrl(path, TTL);
        return data?.signedUrl ?? url;
      }
      return url;
    }));
  } catch (error) {
    console.warn("[media] Signed media unavailable; keeping original URLs.", error);
    return urls;
  }
}

const EXT = {
  "review-photos": ["jpg", "jpeg", "png", "webp", "heic", "gif"],
  "review-videos": ["mp4", "mov", "webm", "m4v"],
} as const;

/** Creates one-time upload links for guest review media; the server picks every path. */
export async function createReviewUploadSlots(bucket: keyof typeof EXT, productId: string, extensions: string[]) {
  const folder = productId.replace(/[^a-z0-9-]/gi, "").slice(0, 120) || "product";
  return Promise.all(extensions.slice(0, 6).map(async (raw) => {
    const ext = raw.toLowerCase();
    if (!(EXT[bucket] as readonly string[]).includes(ext)) return null;
    const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const { data, error } = await supabaseAdmin.storage.from(bucket).createSignedUploadUrl(path);
    if (error || !data) return null;
    const publicUrl = supabaseAdmin.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    return { path, token: data.token, url: publicUrl };
  }));
}
