import { describe, expect, it } from "vitest";
import { gradeSite, type PageFacts, parseSiteUrl } from "./site-check";

const good: PageFacts = {
  https: true,
  httpRedirects: true,
  responseMs: 200,
  title: "A shop",
  description: "It sells things",
  hasViewport: true,
  lang: "en",
  h1Count: 1,
  imageCount: 3,
  imagesMissingAlt: 0,
  hasShareTitle: true,
  hasShareImage: true,
};
const failing = (facts: Partial<PageFacts>) =>
  gradeSite({ ...good, ...facts })
    .filter((c) => !c.pass)
    .map((c) => c.name);

describe("parseSiteUrl", () => {
  it.each([
    ["example.co.uk", "https://example.co.uk/"],
    ["  http://example.com/shop ", "http://example.com/shop"],
    ["HTTPS://Example.com", "https://example.com/"],
    ["bücher.de", "https://xn--bcher-kva.de/"],
    ["example.xn--p1ai", "https://example.xn--p1ai/"],
  ])("accepts %s", (input, expected) => {
    expect(parseSiteUrl(input)?.href).toBe(expected);
  });

  it.each([
    "", "hello", "localhost", "http://127.0.0.1", "http://2130706433",
    "http://0x7f.1", "http://[::1]", "http://169.254.169.254/latest",
    "http://router.local", "http://db.internal.", "ftp://example.com",
    "https://user:pw@example.com", "https://example.com:8080",
    "javascript:alert(1)", "file:///etc/passwd",
  ])("rejects %s", (input) => {
    expect(parseSiteUrl(input)).toBeNull();
  });
});

describe("gradeSite", () => {
  it("passes a tidy page", () => {
    expect(failing({})).toEqual([]);
  });

  it.each<[Partial<PageFacts>, string]>([
    [{ https: false }, "Secure connection"],
    [{ httpRedirects: false }, "Secure connection"],
    [{ responseMs: 2000 }, "Response time"],
    [{ hasViewport: false }, "Works on phones"],
    [{ title: "" }, "Page title"],
    [{ title: "x".repeat(66) }, "Page title"],
    [{ description: "" }, "Search description"],
    [{ hasShareImage: false }, "Link previews"],
    [{ h1Count: 0 }, "Main heading"],
    [{ h1Count: 2 }, "Main heading"],
    [{ imagesMissingAlt: 1 }, "Image descriptions"],
    [{ lang: "" }, "Page language"],
  ])("flags only the problem in %o", (facts, name) => {
    expect(failing(facts)).toEqual([name]);
  });
});
