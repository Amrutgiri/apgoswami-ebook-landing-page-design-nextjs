const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith("#")) continue;
    const [key, ...rest] = line.split("=");
    if (!key) continue;
    const value = rest.join("=");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

const { Tenant } = require("../src/models/Tenant");

function parseHost(url) {
  try {
    const parsed = new URL(url);
    return parsed.host.replace(/^www\./, "");
  } catch (error) {
    return "";
  }
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI.");
  }

  const name = process.env.TENANT_NAME || "Focused Reader";
  const slug = process.env.TENANT_SLUG || "default";
  const domain =
    process.env.TENANT_DOMAIN || parseHost(process.env.SITE_URL || "");

  await mongoose.connect(uri);

  const existing = await Tenant.findOne({
    $or: [{ slug }, { domain: domain || undefined }],
  });

  if (existing) {
    console.log("Tenant already exists:", existing._id.toString());
    await mongoose.disconnect();
    return;
  }

  const tenant = await Tenant.create({
    name,
    slug,
    domain: domain || undefined,
    primaryColor: process.env.TENANT_PRIMARY_COLOR || "#0f172a",
    ebookTitle: process.env.TENANT_EBOOK_TITLE || "The Focused Reader",
    ebookPrice: Number(process.env.PAYMENT_AMOUNT) || 39,
    ebookAvailable: true,
    ebookUrl: process.env.EBOOK_DOWNLOAD_URL || "",
    paymentKey: process.env.RAZORPAY_KEY_ID || "",
    emailConfig: {
      fromName: process.env.TENANT_SENDER_NAME || name,
      fromEmail: process.env.EMAIL_FROM || process.env.SMTP_USER || "",
      replyTo: process.env.TENANT_SUPPORT_EMAIL || "support@focusedreader.com",
      smtpHost: process.env.SMTP_HOST || process.env.EMAIL_HOST || "",
      smtpPort: Number(process.env.SMTP_PORT || process.env.EMAIL_PORT) || 587,
      smtpUser: process.env.SMTP_USER || process.env.EMAIL_USER || "",
      smtpPass: process.env.SMTP_PASS || process.env.EMAIL_PASS || "",
    },
  });

  console.log("Tenant created:", tenant._id.toString());
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
