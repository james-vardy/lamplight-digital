import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteCheckForm } from "../components/SiteCheckForm";
import type { SiteCheckResult } from "../lib/site-check";
import { checkSite } from "../lib/site-check.functions";

const title = "Free website check | Lamplight Digital";
const description =
  "Check your website for free. Nine quick checks on speed, security, search and accessibility, explained in plain English.";

export const Route = createFileRoute("/site-check")({
  validateSearch: (search): { url?: string } =>
    search.url ? { url: String(search.url) } : {},
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: SiteCheck,
});

function SiteCheck() {
  const { url } = Route.useSearch();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SiteCheckResult | null>(null);

  useEffect(() => {
    setResult(null);
    if (!url) return;
    let current = true;
    checkSite({ data: { url } })
      .catch(
        (): SiteCheckResult => ({
          ok: false,
          message: "Something went wrong at our end. Please try again.",
        }),
      )
      .then((next) => {
        if (current) setResult(next);
      });
    return () => {
      current = false;
    };
  }, [url, attempt]);

  const busy = Boolean(url) && !result;

  return (
    <main className="main-content page">
      <h1>How's your website doing?</h1>
      <p className="section-intro">
        We'll load your page once and look at nine things that matter to
        visitors and search engines.
      </p>
      <SiteCheckForm
        defaultUrl={url}
        busy={busy}
        onRepeat={() => setAttempt((n) => n + 1)}
      />
      <div className="check-output" aria-live="polite">
        {busy && <p className="check-status">Having a look at {url}…</p>}
        {result && !result.ok && <p className="form-error">{result.message}</p>}
        {result?.ok && <Report result={result} />}
      </div>
    </main>
  );
}

function Report({ result }: { result: Extract<SiteCheckResult, { ok: true }> }) {
  const passed = result.checks.filter((check) => check.pass).length;
  const total = result.checks.length;
  // Problems first: that's what people came for.
  const checks = result.checks.toSorted(
    (a, b) => Number(a.pass) - Number(b.pass),
  );

  return (
    <>
      <h2>
        {passed === total
          ? `${result.host} passed all ${total}`
          : `${result.host} passed ${passed} of ${total}`}
      </h2>
      <ul className="checks">
        {checks.map((check) => (
          <li key={check.name} className={check.pass ? "check" : "check check-todo"}>
            <span className="check-tag">{check.pass ? "Good" : "To fix"}</span>
            <div>
              <h3>{check.name}</h3>
              <p>{check.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="form-note">
        This reads the page as it's first sent, before any JavaScript runs, so
        it can miss things on sites that build themselves in the browser. The
        response time is one visit from Cloudflare's network.
      </p>
      <p className="hero-actions">
        <Link className="btn" to="/" search={{ site: result.host }} hash="contact">
          {passed === total ? "Say hello" : "Ask us to fix it"}
        </Link>
      </p>
    </>
  );
}
