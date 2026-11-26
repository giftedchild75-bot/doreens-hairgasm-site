import { describe, it, expect, afterEach } from "vitest";
import "./helpers";
import { emailEnabled, setEmailSenderForTesting } from "@/server/email";

afterEach(() => {
  setEmailSenderForTesting(null);
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;
});

describe("email gate (audit F2)", () => {
  it("is off until both the Resend key and the sender address are set", () => {
    expect(emailEnabled()).toBe(false);
    process.env.RESEND_API_KEY = "re_test";
    expect(emailEnabled()).toBe(false);
    process.env.EMAIL_FROM = "Doreen's Hairgasm <orders@example.com>";
    expect(emailEnabled()).toBe(true);
  });

  it("is on when a sender is wired in", () => {
    setEmailSenderForTesting(async () => ({ id: "m1" }));
    expect(emailEnabled()).toBe(true);
  });
});
