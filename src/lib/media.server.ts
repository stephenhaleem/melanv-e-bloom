import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKETS = ["review-photos", "review-videos", "site-media"] as const;
const TTL = 60 * 60 * 24 * 7;

/** Turns stored storage links into short-lived signed links; other URLs pass through. */
export async function signStorageUrls(urls: string[]): Promise<string[]> {
  return Promise.all(urls.map(async (url) => {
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
}
