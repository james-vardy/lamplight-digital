import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { readEnquiry } from "./enquiry";
import { handleEnquiry } from "./enquiry.server";

export const sendEnquiry = createServerFn({ method: "POST" })
  .validator(readEnquiry)
  .handler(({ data }) =>
    handleEnquiry(data, getRequestHeader("cf-connecting-ip") ?? "unknown"),
  );
