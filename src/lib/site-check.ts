export type PageFacts = {
  /** The page we ended up on is served over https. */
  https: boolean;
  /** Visiting the http:// address lands on https. */
  httpRedirects: boolean;
  /** Milliseconds until the server started sending the page. */
  responseMs: number;
  title: string;
  description: string;
  hasViewport: boolean;
  lang: string;
  h1Count: number;
  imageCount: number;
  imagesMissingAlt: number;
  hasShareTitle: boolean;
  hasShareImage: boolean;
};

export type Check = { name: string; pass: boolean; detail: string };

export type SiteCheckResult =
  | { ok: true; host: string; checks: Check[] }
  | { ok: false; message: string };

const SLOW_MS = 800;

/**
 * Turns what someone typed into a web address we're willing to fetch, or null.
 * Only public hostnames on the standard ports: no IPs, logins or local names.
 */
export function parseSiteUrl(input: string): URL | null {
  const text = input.trim();
  if (!text || text.length > 2000) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  return isFetchable(url) ? url : null;
}

export function isFetchable(url: URL): boolean {
  const host = url.hostname.replace(/\.$/, "");
  return (
    (url.protocol === "https:" || url.protocol === "http:") &&
    !url.username &&
    !url.password &&
    !url.port &&
    // A dotted name whose last part has a letter, which rules out every IP.
    /^[a-z\d_-]+(\.[a-z\d_-]+)*\.[a-z][a-z\d-]*$/i.test(host) &&
    !/\.(local|localhost|internal|lan|home|test|invalid)$/i.test(host)
  );
}

export function gradeSite(page: PageFacts): Check[] {
  const seconds = (page.responseMs / 1000).toFixed(2);
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

  return [
    {
      name: "Secure connection",
      pass: page.https && page.httpRedirects,
      detail: !page.https
        ? "The page isn't served over https, so browsers will warn people it's not secure."
        : page.httpRedirects
          ? "Everyone gets the secure version of your site."
          : "There's a secure version, but the http address doesn't send people to it.",
    },
    {
      name: "Response time",
      pass: page.responseMs <= SLOW_MS,
      detail:
        page.responseMs <= SLOW_MS
          ? `Your server answered in ${seconds} seconds.`
          : `Your server took ${seconds} seconds to answer. Under ${SLOW_MS / 1000} is a good target.`,
    },
    {
      name: "Works on phones",
      pass: page.hasViewport,
      detail: page.hasViewport
        ? "The page tells phones to fit it to their screen."
        : "There's no viewport tag, so phones will probably show a tiny desktop page.",
    },
    {
      name: "Page title",
      pass: page.title.length > 0 && page.title.length <= 65,
      detail: !page.title
        ? "There's no title, which is the headline people see in search results."
        : page.title.length > 65
          ? `Your title is ${page.title.length} characters, so search results will probably cut it off.`
          : `Search results can show "${page.title}".`,
    },
    {
      name: "Search description",
      pass: page.description.length > 0,
      detail: page.description
        ? "You've written a description search engines can use."
        : "There's no description, so search engines will pick some text from the page themselves.",
    },
    {
      name: "Link previews",
      pass: page.hasShareTitle && page.hasShareImage,
      detail:
        page.hasShareTitle && page.hasShareImage
          ? "Links shared in messages and on social media get a title and picture."
          : `Links shared in messages and on social media may look bare: ${
              page.hasShareTitle
                ? "the preview picture is"
                : page.hasShareImage
                  ? "the preview title is"
                  : "the preview title and picture are"
            } missing.`,
    },
    {
      name: "Main heading",
      pass: page.h1Count === 1,
      detail:
        page.h1Count === 1
          ? "The page has one clear main heading."
          : page.h1Count === 0
            ? "There's no main heading, which screen readers and search engines look for."
            : `There are ${page.h1Count} main headings. One is clearer.`,
    },
    {
      name: "Image descriptions",
      pass: page.imagesMissingAlt === 0,
      detail:
        page.imageCount === 0
          ? "We didn't find any images that need describing."
          : page.imagesMissingAlt === 0
            ? "Every image has alt text or is marked as decoration."
            : `${plural(page.imagesMissingAlt, "image")} out of ${page.imageCount} can't be read out by a screen reader.`,
    },
    {
      name: "Page language",
      pass: page.lang.length > 0,
      detail: page.lang
        ? "Screen readers and translators know what language the page is in."
        : "The page doesn't say what language it's in, so screen readers have to guess.",
    },
  ];
}
