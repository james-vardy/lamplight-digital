# Lamplight Digital

The website for [Lamplight Digital](https://lamplightdigital.co.uk), a small
web studio in Leeds.

[TanStack Start](https://tanstack.com/start) on
[Cloudflare Workers](https://developers.cloudflare.com/workers/).

## Running it

Needs Node 22.12 or newer.

```bash
npm install
npm run db:migrate:local
npm run dev
```

Everything runs locally, including the database. Enquiry emails are simulated
and nothing gets sent. `npm test` and `npm run typecheck` check the code.

## What's here

| Path | What it is |
| --- | --- |
| `src/routes/index.tsx` | The home page |
| `src/routes/site-check.tsx` | The free website check |
| `src/lib/projects.ts` | The portfolio |
| `src/lib/services.ts` | The "What we do" list |
| `src/lib/enquiry*` | The contact form: rules, saving and emailing |
| `src/lib/site-check*` | The website check: fetching, reading and grading |
| `src/styles.css` | Styles, including the light and dark themes |
| `public/` | Logo, font, icons and portfolio screenshots |
| `migrations/` | Database tables |
| `wrangler.jsonc` | Cloudflare setup |

## Updating the portfolio

Add the screenshot to `public/previews/` and an entry to
`src/lib/projects.ts`. The first project gets the big slot.

## Cloudflare

| Feature | Used for |
| --- | --- |
| D1 | Keeps a copy of every enquiry |
| Email Service | Sends enquiries to contact@lamplightdigital.co.uk |
| Rate limiting | Stops the form and the website check being abused |
| HTMLRewriter | Reads pages for the website check |

Local development, staging and production each have their own database.

## Branches

| Branch | Where it goes |
| --- | --- |
| `dev` | Nowhere. This is where work happens |
| `staging` | <https://staging.lamplightdigital.co.uk> |
| `production` | <https://lamplightdigital.co.uk> |

Work on `dev`, merge `dev` into `staging` to check it, then merge `staging`
into `production` to put it live. Cloudflare builds and deploys the last two
on every push, and stops if the types or tests fail. Staging is hidden from
search engines, and its enquiry emails start with "[Staging]".

## Cloudflare setup

Do this for staging now, and for production when you're ready to go live. In the Cloudflare dashboard go to
**Workers & Pages**, create an application, and import this repository:

| Setting | Staging | Production |
| --- | --- | --- |
| Name | `lamplight-digital-staging` | `lamplight-digital-production` |
| Production branch | `staging` | `production` |
| Build command | `npm run build:staging` | `npm run build:production` |
| Deploy command | `npm run deploy:staging` | `npm run deploy:production` |
| Preview builds | Off | Off |

The build token Cloudflare creates can't use D1, so the first build fails at the
deploy step. Add **Account > D1 > Edit** to that token under **My Profile > API
Tokens**, then retry the build.

> [!WARNING]
> The first production deploy moves `lamplightdigital.co.uk` from the old
> Cloudflare Pages site to the new Worker, without asking. Don't merge into
> `production` until staging looks right. Keep the Pages project around until
> you're happy, in case you need to go back.

For enquiry emails, onboard `lamplightdigital.co.uk` under **Compute > Email
Service > Email Sending**. Until then enquiries are saved but not emailed. To
see those:

```bash
npx wrangler d1 execute DB --remote --env production --command "SELECT * FROM enquiries WHERE emailed = 0"
```
