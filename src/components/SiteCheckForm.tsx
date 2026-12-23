import { useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";

type Props = {
  defaultUrl?: string;
  busy?: boolean;
  /** Called when the address is the one already on screen. */
  onRepeat?: () => void;
};

/** Works as a plain GET form too, if the JavaScript hasn't arrived yet. */
export function SiteCheckForm({ defaultUrl = "", busy, onRepeat }: Props) {
  const navigate = useNavigate();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = String(new FormData(event.currentTarget).get("url")).trim();
    if (!url) return;
    if (url === defaultUrl) onRepeat?.();
    else navigate({ to: "/site-check", search: { url } });
  };

  return (
    <form className="check-form" action="/site-check" onSubmit={submit}>
      <label htmlFor="check-url">Your web address</label>
      <div className="check-row">
        <input
          key={defaultUrl}
          id="check-url"
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="example.co.uk"
          defaultValue={defaultUrl}
          maxLength={2000}
          required
        />
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Checking…" : "Check it"}
        </button>
      </div>
    </form>
  );
}
