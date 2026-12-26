import { env } from "cloudflare:workers";
import { type Enquiry, type EnquiryResult, enquiryProblem } from "./enquiry";

const INBOX = "contact@lamplightdigital.co.uk";
const SENDER = {
  email: "website@lamplightdigital.co.uk",
  name: "Lamplight website",
};

export async function handleEnquiry(
  enquiry: Enquiry,
  visitor: string,
): Promise<EnquiryResult> {
  if (enquiry.company) return { status: "sent" };

  const problem = enquiryProblem(enquiry);
  if (problem) return { status: "error", message: problem };

  const { success } = await env.ENQUIRY_LIMIT.limit({ key: visitor });
  if (!success) {
    return {
      status: "error",
      message: "That's a few messages in a row. Give it a minute and try again.",
    };
  }

  // Save first, so an enquiry survives even if the email doesn't go out.
  const id = await save(enquiry);
  const emailed = await send(enquiry);

  if (emailed) {
    if (id !== null) await markEmailed(id);
    return { status: "sent" };
  }
  if (id !== null) return { status: "saved" };
  return {
    status: "error",
    message: `Something went wrong at our end. Please email ${INBOX} instead.`,
  };
}

async function save(enquiry: Enquiry): Promise<number | null> {
  try {
    const row = await env.DB.prepare(
      "INSERT INTO enquiries (name, email, website, message) VALUES (?, ?, ?, ?) RETURNING id",
    )
      .bind(enquiry.name, enquiry.email, enquiry.website, enquiry.message)
      .first<{ id: number }>();
    return row?.id ?? null;
  } catch (error) {
    console.error("Could not save enquiry", error);
    return null;
  }
}

async function send(enquiry: Enquiry): Promise<boolean> {
  try {
    await env.EMAIL.send({
      to: INBOX,
      from: SENDER,
      replyTo: { email: enquiry.email, name: enquiry.name },
      subject: `${__STAGING__ ? "[Staging] " : ""}Website enquiry from ${enquiry.name}`,
      text: [
        `Name: ${enquiry.name}`,
        `Email: ${enquiry.email}`,
        `Website: ${enquiry.website || "-"}`,
        "",
        enquiry.message,
      ].join("\n"),
    });
    return true;
  } catch (error) {
    console.error("Could not email enquiry", error);
    return false;
  }
}

async function markEmailed(id: number) {
  try {
    await env.DB.prepare("UPDATE enquiries SET emailed = 1 WHERE id = ?")
      .bind(id)
      .run();
  } catch (error) {
    console.error("Could not mark enquiry as emailed", error);
  }
}
