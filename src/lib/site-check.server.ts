import { env } from "cloudflare:workers";
import {
  gradeSite,
  isFetchable,
  type PageFacts,
  parseSiteUrl,
  type SiteCheckResult,
} from "./site-check";

const TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;
const MAX_BYTES = 3_000_000;

export async function checkSiteUrl(
  input: string,
  visitor: string,
): Promise<SiteCheckResult> {
  const url = parseSiteUrl(input);
  if (!url) {
    return {
      ok: false,
      message: "That doesn't look like a web address. Try something like example.co.uk.",
    };
  }

  const { success } = await env.SITE_CHECK_LIMIT.limit({ key: visitor });
  if (!success) {
    return {
      ok: false,
      message: "That's a lot of checks. Give it a minute and try again.",
    };
  }

  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const secureUrl = new URL(url);
  secureUrl.protocol = "https:";
  const plainUrl = new URL(url);
  plainUrl.protocol = "http:";

  // Someone typing http:// still deserves to know about their https version.
  const [secure, plain] = await Promise.all([
    visit(secureUrl, signal),
    visit(plainUrl, signal),
  ]);
  const page = secure ?? plain;

  if (!page) {
    await discard(secure, plain);
    return {
      ok: false,
      message: `We couldn't reach ${url.hostname}. Check the spelling, or it might be down.`,
    };
  }
  if (page !== plain) await discard(plain);

  if (!page.response.ok) {
    await discard(page);
    return {
      ok: false,
      message: `${url.hostname} answered with an error (${page.response.status}). It might block automated visitors like ours.`,
    };
  }
  if (!page.response.headers.get("content-type")?.includes("html")) {
    await discard(page);
    return { ok: false, message: "That address isn't a web page we can read." };
  }

  try {
    const facts = await readPage(page.response);
    return {
      ok: true,
      host: page.url.hostname,
      checks: gradeSite({
        ...facts,
        https: page.url.protocol === "https:",
        httpRedirects: !plain || plain.url.protocol === "https:",
        responseMs: page.responseMs,
      }),
    };
  } catch (error) {
    console.warn("Site check could not read page", url.hostname, error);
    return {
      ok: false,
      message: `${url.hostname} took too long to send its page.`,
    };
  }
}

type Visit = { url: URL; response: Response; responseMs: number };

/** Follows redirects by hand so every hop gets the same address checks. */
async function visit(start: URL, signal: AbortSignal): Promise<Visit | null> {
  let url = start;
  const startedAt = Date.now();
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const response = await fetch(url, {
        redirect: "manual",
        signal,
        headers: {
          accept: "text/html",
          "user-agent":
            "Mozilla/5.0 (compatible; LamplightSiteCheck/1.0; +https://lamplightdigital.co.uk/site-check)",
        },
      });
      const location = response.headers.get("location");
      if (response.status >= 300 && response.status < 400 && location) {
        await response.body?.cancel();
        url = new URL(location, url);
        if (!isFetchable(url)) return null;
        continue;
      }
      // Cloudflare's own "couldn't connect" and "bad certificate" responses.
      if (response.status >= 520 && response.status <= 530) {
        await response.body?.cancel();
        return null;
      }
      return { url, response, responseMs: Date.now() - startedAt };
    }
  } catch {
    // Unreachable, bad certificate or too slow. All mean "no page" here.
  }
  return null;
}

async function discard(...visits: (Visit | null)[]) {
  await Promise.allSettled(visits.map((v) => v?.response.body?.cancel()));
}

type Markup = Omit<PageFacts, "https" | "httpRedirects" | "responseMs">;

async function readPage(response: Response): Promise<Markup> {
  const facts: Markup = {
    title: "",
    description: "",
    hasViewport: false,
    lang: "",
    h1Count: 0,
    imageCount: 0,
    imagesMissingAlt: 0,
    hasShareTitle: false,
    hasShareImage: false,
  };

  const rewriter = new HTMLRewriter()
    .on("html", {
      element(el) {
        facts.lang = el.getAttribute("lang")?.trim() ?? "";
      },
    })
    .on("head > title", {
      text(chunk) {
        facts.title += chunk.text;
      },
    })
    .on("meta", {
      element(el) {
        const content = el.getAttribute("content")?.trim() ?? "";
        if (!content) return;
        const key = (el.getAttribute("name") ?? el.getAttribute("property") ?? "")
          .trim()
          .toLowerCase();
        if (key === "description") facts.description = content;
        if (key === "viewport") facts.hasViewport = true;
        if (key === "og:title") facts.hasShareTitle = true;
        if (key === "og:image") facts.hasShareImage = true;
      },
    })
    .on("h1", {
      element() {
        facts.h1Count++;
      },
    })
    .on("img", {
      element(el) {
        facts.imageCount++;
        if (!el.hasAttribute("alt")) facts.imagesMissingAlt++;
      },
    });

  const reader = rewriter.transform(response).body?.getReader();
  let bytes = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      break;
    }
  }

  facts.title = decodeEntities(facts.title).replace(/\s+/g, " ").trim();
  return facts;
}

/** HTMLRewriter hands back raw text, so undo the escapes titles tend to use. */
function decodeEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    ndash: "–", mdash: "—", middot: "·", rsquo: "’", lsquo: "‘",
    pound: "£", copy: "©", raquo: "»", laquo: "«", bull: "•",
  };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== "#") return named[code] ?? match;
    const point = /^#x/i.test(code)
      ? Number.parseInt(code.slice(2), 16)
      : Number.parseInt(code.slice(1), 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}
