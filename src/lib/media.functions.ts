import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { signStorageUrls } from "./media.server";

export const signMediaUrls = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ urls: z.array(z.string().max(2000)).max(200) }).parse(d))
  .handler(async ({ data }) => ({ urls: await signStorageUrls(data.urls) }));

export const getReviewUploadSlots = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    bucket: z.enum(["review-photos", "review-videos"]),
    productId: z.string().min(1).max(200),
    extensions: z.array(z.string().max(10)).max(6),
  }).parse(d))
  .handler(async ({ data }) => {
    const { createReviewUploadSlots } = await import("./media.server");
    return { slots: await createReviewUploadSlots(data.bucket, data.productId, data.extensions) };
  });
