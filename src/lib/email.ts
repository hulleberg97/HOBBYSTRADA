import nodemailer, { type Transporter } from "nodemailer";

export type Attachment = { filename: string; content: Buffer; contentType: string };
type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string; attachments?: Attachment[]; avmeld?: string };

const from = () => process.env.EMAIL_FROM ?? "HOBBYSTRADA <post@hobbystrada.no>";

let transport: Transporter | undefined;

/** E-postserveren hos domene.no (SMTP_HOST, SMTP_USER, SMTP_PASS). */
function smtp() {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!host || !user || !pass) return undefined;
  const port = Number(process.env.SMTP_PORT ?? 465);
  transport ??= nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  return transport;
}

/**
 * Auto-Submitted sier at e-posten er en automatisk beskjed (RFC 3834). avmeld gir avmeldingsknapp i Gmail, Apple Mail og flere,
 * og brukes bare for varsler man kan slå av, ikke for beskjeder om egne annonser og samtaler.
 */
const hoder = (avmeld?: string) => ({
  "Auto-Submitted": "auto-generated",
  ...(avmeld ? { "List-Unsubscribe": `<${avmeld}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : {}),
});

/** Sender e-post via SMTP (Domene AS). Returnerer false hvis e-post ikke er satt opp eller sendingen feilet. */
export async function sendEmail({ to, subject, text, html, replyTo, attachments, avmeld }: Mail) {
  if (isPlaceholderEmail(to)) return false;
  const mailer = smtp();
  if (mailer) {
    try {
      await mailer.sendMail({ from: from(), to, subject, text, html, replyTo, attachments, headers: hoder(avmeld) });
      return true;
    } catch (e) {
      console.error("E-post feilet", e);
      return false;
    }
  }
  // Ingen reserveløsning via andre leverandører: personvernerklæringen nevner bare Domene AS
  return false;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Kroner uten øre når beløpet er helt, f.eks. «10 000 kr». */
export const kr = (price: number) => `${new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 2 }).format(price)} kr`;

type Item = { title: string; image?: string | null; price?: number | null; url: string };

/**
 * E-post i HOBBYSTRADA-design. Toppen er ett bilde, så den ser lik ut også når e-postappen bruker mørk modus.
 * Bygget med tabeller, så den holder formen i Gmail, Outlook og Apple Mail. All tekst escapes.
 */
export function brandedEmail({
  title,
  intro,
  quote,
  item,
  code,
  button,
  url,
  outro,
  reason = "Du får denne e-posten fordi du har en konto på HOBBYSTRADA.",
  avmeld,
}: {
  title: string;
  intro: string;
  quote?: string;
  item?: Item;
  code?: string;
  button?: string;
  url?: string;
  outro: string;
  reason?: string;
  /** Adressen til siden der varselet slås av. */
  avmeld?: string;
}) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.hobbystrada.no";
  const font = "'Suisse Intl','Helvetica Neue',Arial,sans-serif";
  const image = item?.image?.startsWith("/") ? site + item.image : item?.image;
  const card = item
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border:1px solid #DDDFEA;border-radius:14px;border-collapse:separate">
        <tr>
          ${image ? `<td width="76" style="padding:12px 0 12px 12px;vertical-align:middle"><a href="${esc(item.url)}"><img src="${esc(image!)}" width="64" height="88" alt="" style="display:block;width:64px;height:88px;object-fit:cover;border-radius:8px;border:0;background:#EEF0F6"></a></td>` : ""}
          <td style="padding:14px 16px;vertical-align:middle;font-family:${font}">
            <a href="${esc(item.url)}" style="color:#13151B;text-decoration:none;font-size:15px;font-weight:600;line-height:1.4">${esc(item.title)}</a>
            ${item.price ? `<div style="margin-top:4px;font-size:15px;font-weight:600;color:#13151B">${esc(kr(item.price))}</div>` : ""}
          </td>
        </tr>
      </table>`
    : "";
  return `<!doctype html>
<html lang="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#F7F8FB">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F8FB">
  <tr><td align="center" style="padding:28px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
      <tr><td><a href="${site}" style="text-decoration:none"><img src="${site}/email/header.png" width="600" alt="HOBBYSTRADA" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:16px 16px 0 0;background:#13151B;color:#FFFFFF;font-family:${font};font-size:22px;font-weight:600"></a></td></tr>
      <tr><td style="background:#ffffff;border-radius:0 0 16px 16px;padding:32px 32px 36px;font-family:${font};color:#13151B">
        <h1 style="margin:0 0 10px;font-size:24px;line-height:1.25;font-weight:600;color:#13151B">${esc(title)}</h1>
        <p style="margin:0 0 24px;font-size:16px;line-height:1.55;color:#525769">${esc(intro)}</p>
        ${card}
        ${quote ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px"><tr><td style="border-left:3px solid #C2C6D7;background:#F7F8FB;border-radius:0 12px 12px 0;padding:14px 18px;font-size:15px;line-height:1.55;color:#13151B;white-space:pre-line">${esc(quote)}</td></tr></table>` : ""}
        ${code ? `<p style="margin:0 0 28px;padding:16px;background:#F7F8FB;border:1px solid #DDDFEA;border-radius:12px;text-align:center;font-size:30px;font-weight:600;letter-spacing:8px;color:#13151B">${esc(code)}</p>` : ""}
        ${
          button && url
            ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px"><tr><td style="border-radius:8px;background:#0B1035">
          <a href="${esc(url)}" style="display:inline-block;padding:15px 30px;font-family:${font};font-size:16px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:8px">${esc(button)}&nbsp;&rarr;</a>
        </td></tr></table>`
            : ""
        }
        <p style="margin:0;font-size:14px;line-height:1.55;color:#525769;white-space:pre-line">${esc(outro)}</p>
      </td></tr>
      <tr><td align="center" style="padding:22px 16px 0;font-family:${font};font-size:12px;line-height:1.6;color:#525769">
        <a href="${site}" style="color:#13151B;font-weight:600;text-decoration:none;letter-spacing:.06em">HOBBYSTRADA</a><br>
        Fotballkort fra samlere<br>
        ${esc(reason)}${avmeld ? `<br><a href="${esc(avmeld)}" style="color:#525769;text-decoration:underline">Slå av dette varselet</a>` : ""}
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

/** Kontoer fra Vipps uten bekreftet e-post får en erstatningsadresse som ikke kan motta e-post. */
export const isPlaceholderEmail = (email: string | null | undefined) => Boolean(email?.endsWith("@brukere.hobbystrada.no"));
