import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { signStorageUrls } from "./media.server";

export const signMediaUrls = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ urls: z.array(z.string().max(2000)).max(200) }).parse(d))
  .handler(async ({ data }) => ({ urls: await signStorageUrls(data.urls) }));
