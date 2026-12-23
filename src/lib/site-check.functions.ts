import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { checkSiteUrl } from "./site-check.server";

export const checkSite = createServerFn({ method: "POST" })
  .validator((input: { url: string }) => ({ url: String(input?.url ?? "") }))
  .handler(({ data }) =>
    checkSiteUrl(data.url, getRequestHeader("cf-connecting-ip") ?? "unknown"),
  );
