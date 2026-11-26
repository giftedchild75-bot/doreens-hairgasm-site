/**
 * Shown wherever the site would otherwise promise an email while no email provider is set up
 * (audit F2). It tells the truth and points to WhatsApp, where the business actually answers.
 */
import { whatsappLink } from "@/lib/env";

export function EmailOffHelp({ need, message }: { need: string; message: string }) {
  return (
    <div className="notice" role="status">
      <p style={{ margin: "0 0 10px" }}>{need} We can&apos;t send emails from the website yet, so please message us on WhatsApp and we&apos;ll sort it out with you.</p>
      <p style={{ margin: 0 }}>
        <a className="mini-link" href={whatsappLink(message)} target="_blank" rel="noopener">Message us on WhatsApp</a>
      </p>
    </div>
  );
}
