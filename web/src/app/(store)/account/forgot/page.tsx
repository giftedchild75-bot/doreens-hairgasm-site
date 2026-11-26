import type { Metadata } from "next";
import { ActionForm, Field } from "@/components/ActionForm";
import { forgotAction } from "../actions";
import { EmailOffHelp } from "@/components/EmailOffHelp";
import { emailEnabled } from "@/server/email";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 440 }}>
        <div className="page-head"><h1>Reset your password</h1><p>{emailEnabled() ? <>Enter your email and we&apos;ll send you a reset link.</> : <>We&apos;ll help you get back into your account.</>}</p></div>
        {emailEnabled() ? (
          <ActionForm action={forgotAction} submitLabel="Send reset link">
            <Field name="email" label="Email" type="email" autoComplete="email" />
          </ActionForm>
        ) : (
          <EmailOffHelp need="Resetting a password needs an email link." message="Hello, I need help resetting my Doreen's Hairgasm account password." />
        )}
      </div>
    </div>
  );
}
