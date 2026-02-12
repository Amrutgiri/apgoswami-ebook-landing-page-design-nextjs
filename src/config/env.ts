export const env = {
  MONGODB_URI: process.env.MONGODB_URI,
  ADMIN_API_KEY: process.env.ADMIN_API_KEY,
  NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  ADMIN_JWT_SECRET: process.env.ADMIN_JWT_SECRET,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  PAYMENT_AMOUNT: process.env.PAYMENT_AMOUNT,
  NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  CRON_SECRET: process.env.CRON_SECRET,
  MAX_FOLLOWUP_EMAILS: process.env.MAX_FOLLOWUP_EMAILS,
  SUPER_ADMIN_EMAIL: process.env.SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD,
  SUPER_ADMIN_JWT_SECRET: process.env.SUPER_ADMIN_JWT_SECRET,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  EMAIL_FROM: process.env.EMAIL_FROM,
  EBOOK_DOWNLOAD_URL: process.env.EBOOK_DOWNLOAD_URL,
  SITE_URL: process.env.SITE_URL,
};

export function assertServerEnv() {
  if (!env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI in environment variables.");
  }
}
