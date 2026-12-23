import { expect, it } from "vitest";
import { enquiryProblem, readEnquiry } from "./enquiry";

const valid = { name: "Sam", email: "sam@example.com", message: "Hello" };
const problem = (input: object) =>
  enquiryProblem(readEnquiry({ ...valid, ...input }));

it("accepts a normal enquiry without a website", () => {
  expect(problem({})).toBeNull();
});

it("asks for anything missing", () => {
  expect(problem({ name: "  " })).toMatch(/name/);
  expect(problem({ email: "sam@" })).toMatch(/email/);
  expect(problem({ message: "" })).toMatch(/message/);
});

it("limits length", () => {
  expect(problem({ message: "x".repeat(5001) })).toMatch(/5000/);
});

it("keeps line breaks out of anything used in an email header", () => {
  expect(readEnquiry({ ...valid, name: "Sam\r\nBcc: a@b.c" }).name).toBe(
    "Sam Bcc: a@b.c",
  );
});

it("survives junk input", () => {
  expect(enquiryProblem(readEnquiry(null))).toMatch(/name/);
  expect(enquiryProblem(readEnquiry({ name: 4 }))).toMatch(/name/);
});
