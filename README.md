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

### First deploy

1. In the Cloudflare dashboard, onboard `lamplightdigital.co.uk` under
   **Compute > Email Service > Email Sending**. Until then enquiries are saved
   but not emailed.
2. Deploy, which also creates the database, then add its tables:

   ```bash
   npm run deploy
   npm run db:migrate
   ```

3. Try it on the `workers.dev` address, then add `lamplightdigital.co.uk` to
   the Worker as a custom domain.

After that, `npm run deploy` is enough, plus `npm run db:migrate` whenever
there's a new file in `migrations/`.

To see enquiries that were saved but not emailed:

```bash
npx wrangler d1 execute DB --remote --command "SELECT * FROM enquiries WHERE emailed = 0"
```
