export type Enquiry = {
  name: string;
  email: string;
  website: string;
  message: string;
  /** Hidden from people. Only bots fill it in. */
  company: string;
};

export type EnquiryResult =
  | { status: "sent" }
  | { status: "saved" }
  | { status: "error"; message: string };

const LIMITS = {
  name: 100,
  email: 254,
  website: 300,
  message: 5000,
  company: 300,
} satisfies Record<keyof Enquiry, number>;

/** Coerces untrusted input into an Enquiry, trimmed. */
export function readEnquiry(input: unknown): Enquiry {
  const source = (input ?? {}) as Record<string, unknown>;
  const text = (key: keyof Enquiry) =>
    typeof source[key] === "string" ? source[key].trim() : "";
  // Everything but the message is one line, and ends up in email headers.
  const line = (key: keyof Enquiry) =>
    text(key).replace(/[\p{Cc}\u2028\u2029]+/gu, " ");
  return {
    name: line("name"),
    email: line("email"),
    website: line("website"),
    message: text("message"),
    company: line("company"),
  };
}

/** Returns what's wrong with an enquiry, or null if it's fine to send. */
export function enquiryProblem(enquiry: Enquiry): string | null {
  if (!enquiry.name) return "Please tell us your name.";
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(enquiry.email))
    return "That email address doesn't look right.";
  if (!enquiry.message) return "Please write us a message.";
  for (const key of Object.keys(LIMITS) as (keyof Enquiry)[]) {
    if (enquiry[key].length > LIMITS[key])
      return `Your ${key} is a bit long. Please keep it under ${LIMITS[key]} characters.`;
  }
  return null;
}
