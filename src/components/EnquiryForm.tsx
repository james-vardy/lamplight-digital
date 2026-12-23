import { type FormEvent, useEffect, useState } from "react";
import { type EnquiryResult, enquiryProblem, readEnquiry } from "../lib/enquiry";
import { sendEnquiry } from "../lib/enquiry.functions";

type State = { status: "idle" } | { status: "sending" } | EnquiryResult;

export function EnquiryForm({ website = "" }: { website?: string }) {
  const [state, setState] = useState<State>({ status: "idle" });
  // Until React is running, submitting would put the message in the URL.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const enquiry = readEnquiry(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    const problem = enquiryProblem(enquiry);
    if (problem) return setState({ status: "error", message: problem });

    setState({ status: "sending" });
    try {
      setState(await sendEnquiry({ data: enquiry }));
    } catch {
      setState({
        status: "error",
        message: "That didn't send. Check your connection and try again.",
      });
    }
  };

  if (state.status === "sent" || state.status === "saved") {
    return (
      <div className="panel" role="status">
        <h3>Thanks, we've got it.</h3>
        <p>
          {state.status === "sent"
            ? "One of us will get back to you by email."
            : "Your message is saved, but our email alert didn't go out. If it's urgent, please email us as well."}
        </p>
      </div>
    );
  }

  return (
    <form className="panel enquiry-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="enquiry-name">Name</label>
        <input id="enquiry-name" name="name" autoComplete="name" maxLength={100} required />
      </div>
      <div className="field">
        <label htmlFor="enquiry-email">Email</label>
        <input
          id="enquiry-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </div>
      <div className="field field-wide">
        <label htmlFor="enquiry-website">
          Current website <span className="optional">(if you have one)</span>
        </label>
        <input
          key={website}
          id="enquiry-website"
          name="website"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          maxLength={300}
          defaultValue={website}
        />
      </div>
      <div className="field field-wide">
        <label htmlFor="enquiry-message">Message</label>
        <textarea id="enquiry-message" name="message" rows={5} maxLength={5000} required />
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="enquiry-company">Leave this empty</label>
        <input id="enquiry-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field-wide form-end">
        <button
          className="btn"
          type="submit"
          disabled={!ready || state.status === "sending"}
        >
          {state.status === "sending" ? "Sending…" : "Send it"}
        </button>
        <span className="form-note">We'll only use your details to reply.</span>
      </div>
      <p className="form-error field-wide" role="alert">
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}
