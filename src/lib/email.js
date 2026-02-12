import nodemailer from "nodemailer";
import { env } from "@/config/env";

function getTransport() {
  if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_USER || !env.SMTP_PASS) {
    throw new Error("Missing SMTP configuration in environment variables.");
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

const ebookCopy = {
  en: {
    brand: "The Focused Reader",
    subject: "Your Focused Reader ebook download",
    header: "Your ebook is ready",
    thanks:
      "Thank you for joining The Focused Reader. This guide will help you retain more from every book, build a consistent learning rhythm, and turn insights into action.",
    insideTitle: "Inside the ebook",
    insideBody:
      "A 120-page system covering reading rituals, retention maps, speed calibration, and a note-to-output pipeline.",
    cta: "Download the ebook",
    support:
      "If you have any issues accessing the file, reply to this email or reach us at",
    footer: "You received this email because you requested a download.",
    invoiceLabel: "Invoice number",
  },
  gu: {
    brand: "The Focused Reader",
    subject: "તમારો The Focused Reader ઇબુક ડાઉનલોડ",
    header: "તમારી ઇબુક તૈયાર છે",
    thanks:
      "The Focused Readerમાં જોડાવા બદલ આભાર. આ માર્ગદર્શિકા તમને દરેક પુસ્તકમાંથી વધુ યાદ રાખવામાં, સતત શીખવાની લય બનાવવામાં અને ઇન્સાઇટ્સને એક્શન સુધી પહોંચાડવામાં મદદ કરશે.",
    insideTitle: "ઇબુકમાં શું છે",
    insideBody:
      "120 પાનાનું સિસ્ટમ જેમાં વાંચનની રૂટિન, રિટેન્શન મેપ્સ, સ્પીડ કૅલિબ્રેશન અને નોટ-ટુ-આઉટપુટ પાઇપલાઇન શામેલ છે.",
    cta: "ઇબુક ડાઉનલોડ કરો",
    support:
      "ફાઇલ ઍક્સેસ કરવામાં સમસ્યા હોય તો આ ઇમેઇલનો જવાબ આપો અથવા સંપર્ક કરો",
    footer:
      "તમે આ ઇમેઇલ ડાઉનલોડ માટે વિનંતી કરેલી હોવાથી પ્રાપ્ત કરી રહ્યા છો.",
    invoiceLabel: "ઇન્વોઇસ નંબર",
  },
};

function buildEbookEmail({ name, downloadUrl, invoiceNumber, locale, brand }) {
  const firstName = name?.trim()?.split(" ")[0] || "there";
  const copy = ebookCopy[locale] || ebookCopy.en;
  const brandName = brand?.name || copy.brand || "The Focused Reader";
  const primaryColor = brand?.primaryColor || "#0f172a";
  const supportEmail = brand?.supportEmail || "support@focusedreader.com";

  return `
  <div style="margin:0;padding:0;background:${primaryColor};font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:640px;margin:0 auto;padding:28px 16px;">
      <div style="background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:${primaryColor};padding:24px 28px;">
          <p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#94a3b8;">
            ${brandName}
          </p>
          <h1 style="margin:10px 0 0 0;font-size:22px;color:#ffffff;">
            ${copy.header}
          </h1>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 12px 0;font-size:16px;line-height:1.6;color:#0f172a;">
            Hi ${firstName},
          </p>
          <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#334155;">
            ${copy.thanks}
          </p>
          ${
            invoiceNumber
              ? `<p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#475569;">
                  ${copy.invoiceLabel}: <strong style="color:#0f172a;">${invoiceNumber}</strong>
                </p>`
              : ""
          }
          <div style="margin:20px 0 22px 0;padding:16px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0;">
            <p style="margin:0 0 6px 0;font-size:14px;font-weight:600;color:#0f172a;">
              ${copy.insideTitle}
            </p>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
              ${copy.insideBody}
            </p>
          </div>
          <div style="text-align:left;margin:22px 0;">
            <a href="${downloadUrl}" style="display:inline-block;padding:14px 24px;background:${primaryColor};color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;font-size:14px;">
              ${copy.cta}
            </a>
          </div>
          <p style="margin:0 0 16px 0;font-size:13px;line-height:1.6;color:#475569;">
            ${copy.support}
            <a href="mailto:${supportEmail}" style="color:#0f172a;font-weight:600;text-decoration:none;">${supportEmail}</a>.
          </p>
        </div>
        <div style="background:#f1f5f9;padding:18px 28px;text-align:center;">
          <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
            ${brandName} - 221B Market Street, Suite 12, San Francisco, CA
          </p>
          <p style="margin:6px 0 0 0;font-size:12px;line-height:1.5;color:#94a3b8;">
            ${copy.footer}
          </p>
        </div>
      </div>
    </div>
  </div>
  `;
}

export async function sendEbookEmail(to, name, options = {}) {
  if (!to) {
    throw new Error("Recipient email is required.");
  }

  const downloadUrl = env.EBOOK_DOWNLOAD_URL || env.SITE_URL || "https://focusedreader.com";
  const transport = getTransport();

  const html = buildEbookEmail({
    name,
    downloadUrl,
    invoiceNumber: options.invoiceNumber,
    locale: options.locale || "en",
    brand: options.brand,
  });

  const senderEmail =
    options.brand?.senderEmail || env.EMAIL_FROM || env.SMTP_USER;
  const senderName = options.brand?.senderName || options.brand?.name;
  const fromValue =
    senderEmail && senderName ? `${senderName} <${senderEmail}>` : senderEmail;

  const info = await transport.sendMail({
    from: fromValue || `The Focused Reader <${env.SMTP_USER}>`,
    to,
    subject: (ebookCopy[options.locale] || ebookCopy.en).subject,
    html,
    attachments: options.attachments || [],
  });

  return info;
}

function buildFollowUpEmail({ name, day, locale, brand }) {
  const firstName = name?.trim()?.split(" ")[0] || "there";
  const brandName = brand?.name || "The Focused Reader";
  const primaryColor = brand?.primaryColor || "#0f172a";
  const supportEmail = brand?.supportEmail || "support@focusedreader.com";

  const localizedContent = {
    en: {
      2: {
        subject: "Day 2: How to get the most from your ebook",
        headline: "Let's turn your ebook into a system",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            Start with a 20-minute focus block. Read one chapter and capture only three insights:
            the core idea, one actionable step, and one question to explore.
          </p>
          <ul style="margin:0 0 16px 16px;padding:0;color:#334155;font-size:14px;line-height:1.6;">
            <li>Highlight 3 ideas maximum per section</li>
            <li>Write a 2-sentence summary in your own words</li>
            <li>Schedule a 10-minute review for tomorrow</li>
          </ul>
        `,
        cta: "Open the ebook",
      },
      5: {
        subject: "Day 5: Tips to compound your reading value",
        headline: "Small tweaks, massive retention",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            Try the 3-2-1 review: three takeaways, two experiments, one commitment.
            This pattern keeps insights moving from page to practice.
          </p>
          <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#475569;">
            Bonus: Turn one insight into a short memo or post. Sharing reinforces memory.
          </p>
        `,
        cta: "Review the quick-start section",
      },
      7: {
        subject: "Day 7: Quick feedback + next step",
        headline: "How is the system working for you?",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            If the ebook helped you, I'd love a quick reply with one win or one place you got stuck.
            Your feedback shapes the next update.
          </p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
            If you want deeper guidance, I also offer a guided implementation sprint.
            Reply to learn more.
          </p>
        `,
        cta: "Reply with feedback",
      },
    },
    gu: {
      2: {
        subject: "દિવસ 2: ઇબુકનો શ્રેષ્ઠ ઉપયોગ",
        headline: "ચાલો ઇબુકને સિસ્ટમમાં ફેરવીએ",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            20 મિનિટના ફોકસ બ્લોકથી શરૂઆત કરો. એક અધ્યાય વાંચો અને ફક્ત ત્રણ ઇન્સાઇટ્સ કૅપ્ચર કરો:
            મુખ્ય વિચાર, એક કાર્યવાહી પગલું અને એક શોધપ્રશ્ન.
          </p>
          <ul style="margin:0 0 16px 16px;padding:0;color:#334155;font-size:14px;line-height:1.6;">
            <li>દર વિભાગમાં વધારેમાં વધારે 3 હાઇલાઇટ્સ</li>
            <li>તમારા શબ્દોમાં 2 વાક્યનો સારાંશ લખો</li>
            <li>કાલે 10 મિનિટનું રિવ્યુ શેડ્યૂલ કરો</li>
          </ul>
        `,
        cta: "ઇબુક ખોલો",
      },
      5: {
        subject: "દિવસ 5: વધુ મૂલ્ય મેળવવાના ટીપ્સ",
        headline: "નાનાં ફેરફારો, મોટું રિટેન્શન",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            3-2-1 રિવ્યુ અજમાવો: ત્રણ ટેકઅવે, બે પ્રયોગો, એક પ્રતિબદ્ધતા.
            આ પેટર્ન ઇન્સાઇટ્સને પેજથી પ્રેક્ટિસ સુધી પહોંચાડે છે.
          </p>
          <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#475569;">
            બોનસ: એક ઇન્સાઇટને નાનું મેમો અથવા પોસ્ટ બનાવો. શેરિંગથી યાદદાસ્ત મજબૂત થાય છે.
          </p>
        `,
        cta: "ક્વિક-સ્ટાર્ટ વિભાગ જુઓ",
      },
      7: {
        subject: "દિવસ 7: ઝડપી પ્રતિસાદ + આગળનું પગલું",
        headline: "સિસ્ટમ તમારા માટે કેવી રીતે કામ કરે છે?",
        body: `
          <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
            જો ઇબુક મદદરૂપ થઈ હોય, તો કૃપા કરીને એક જીત અથવા એક અટકેલી જગ્યાની નોંધ મોકલો.
            તમારા પ્રતિસાદથી આગામી અપડેટ તૈયાર થશે.
          </p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
            જો વધુ માર્ગદર્શન જોઈએ હોય, તો હું ગાઇડેડ ઇમ્પ્લિમેન્ટેશન સ્પ્રિન્ટ પણ આપું છું.
            વધુ જાણ માટે જવાબ આપો.
          </p>
        `,
        cta: "પ્રતિસાદ માટે જવાબ આપો",
      },
    },
  };

  const content = (localizedContent[locale] || localizedContent.en)[day];

  if (!content) {
    throw new Error("Unsupported follow-up day.");
  }

  const downloadUrl =
    env.EBOOK_DOWNLOAD_URL || env.SITE_URL || "https://focusedreader.com";

  return {
    subject: content.subject,
    html: `
      <div style="margin:0;padding:0;background:${primaryColor};font-family:Arial,Helvetica,sans-serif;">
        <div style="max-width:640px;margin:0 auto;padding:28px 16px;">
          <div style="background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;">
            <div style="background:${primaryColor};padding:24px 28px;">
              <p style="margin:0;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#94a3b8;">
                ${brandName}
              </p>
              <h1 style="margin:10px 0 0 0;font-size:22px;color:#ffffff;">
                ${content.headline}
              </h1>
            </div>
            <div style="padding:28px;">
              <p style="margin:0 0 12px 0;font-size:16px;line-height:1.6;color:#0f172a;">
                Hi ${firstName},
              </p>
              ${content.body}
              <div style="text-align:left;margin:22px 0;">
                <a href="${downloadUrl}" style="display:inline-block;padding:14px 24px;background:${primaryColor};color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;font-size:14px;">
                  ${content.cta}
                </a>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#475569;">
                Need help? Reply to this email or contact
                <a href="mailto:${supportEmail}" style="color:#0f172a;font-weight:600;text-decoration:none;">${supportEmail}</a>.
              </p>
            </div>
            <div style="background:#f1f5f9;padding:18px 28px;text-align:center;">
              <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
                ${brandName} - 221B Market Street, Suite 12, San Francisco, CA
              </p>
              <p style="margin:6px 0 0 0;font-size:12px;line-height:1.5;color:#94a3b8;">
                You received this email because you requested a download.
              </p>
            </div>
          </div>
        </div>
      </div>
    `,
  };
}

export async function sendFollowUpEmail(to, name, day, locale = "en", brand) {
  if (!to) {
    throw new Error("Recipient email is required.");
  }

  const transport = getTransport();
  const template = buildFollowUpEmail({ name, day, locale, brand });

  const fromValue =
    brand?.senderEmail && brand?.senderName
      ? `${brand.senderName} <${brand.senderEmail}>`
      : brand?.senderEmail || env.EMAIL_FROM || `The Focused Reader <${env.SMTP_USER}>`;

  const info = await transport.sendMail({
    from: fromValue,
    to,
    subject: template.subject,
    html: template.html,
  });

  return info;
}