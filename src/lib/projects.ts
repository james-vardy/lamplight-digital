export type Project = {
  name: string;
  url: string;
  preview: string;
  previewAlt: string;
  meta: string;
  description: string;
};

export const projects: Project[] = [
  {
    name: "Private Regcords",
    url: "https://privateregcords.co.uk",
    preview: "/previews/private-regcords.jpg",
    previewAlt: "Screenshot of the Private Regcords website",
    meta: "Record label · Online shop",
    description:
      "Next.js storefront on Vercel. Stripe checkout for vinyl and merch, plus a release catalogue, event listings and a mailing list.",
  },
  {
    name: "The Hangover Sessions",
    url: "https://thehangoversessions.co.uk",
    preview: "/previews/hangover-sessions.jpg",
    previewAlt: "Screenshot of The Hangover Sessions website",
    meta: "Live sessions · Video",
    description:
      "One static page, no framework. A full-screen video loop and two links out, served through Cloudflare.",
  },
  {
    name: "Kiosk",
    url: "https://kiosk.privateregcords.co.uk",
    preview: "/previews/kiosk.jpg",
    previewAlt: "Screenshot of the Kiosk band website",
    meta: "Band site · One page",
    description:
      "Astro one-pager, static output. Bandcamp embed, streaming links and a mailing list signup.",
  },
  {
    name: "Dom Richmond",
    url: "https://domrichmond.com",
    preview: "/previews/dom-richmond.jpg",
    previewAlt: "Screenshot of the Dom Richmond website",
    meta: "Producer · Portfolio",
    description:
      "Astro site, static output, for a producer and mixer at Eiger Studios. Services, Spotify embeds of recent work and a page for his podcast.",
  },
  {
    name: "Our Mutual Friend",
    url: "https://ourmutualfriend.live",
    preview: "/previews/our-mutual-friend.jpg",
    previewAlt: "Screenshot of the Our Mutual Friend website",
    meta: "New music night · London",
    description:
      "Astro on Cloudflare. A poster wall of past and upcoming nights, DICE and SEE ticket links, a mailing list and a scrapbook visitors can sign.",
  },
];
