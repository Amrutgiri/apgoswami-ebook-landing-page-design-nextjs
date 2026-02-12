1) Tenant Detection
Every request checks the domain or subdomain.
That host maps to a Tenant record.
Tenant controls branding, limits, plan features.
2) Landing Page Flow
User opens / → redirected to /en or /gu based on browser language.
Tenant branding is applied (logo, colors, name).
User submits lead form:
Rate limit checked per tenant.
Lead cap checked based on plan.
Lead saved → email sent with ebook.
Follow‑up sequence scheduled.
3) Payment Flow
User clicks “Buy Now”.
/api/payment/create-order generates Razorpay order.
Razorpay checkout opens.
On success:
Frontend calls /api/payment/verify.
Signature verified.
Order saved as PAID.
Invoice generated + emailed.
Usage counters updated.
4) Email Automation
Ebook email goes immediately after lead/payment.
Follow‑ups run by cron:
Day 2 → “How to use ebook”
Day 5 → Tips/value
Day 7 → Feedback/upsell
Each tenant/user tracked with:
followUpStep
lastEmailSentAt
followUpCompleted
5) Tenant Admin Panel (/admin)
Login via admin credentials.
View leads, orders, invoices.
Export CSV.
Trigger manual follow‑up resend.
Manage ebook details (title, price, URL, upload PDF).
6) Super Admin Panel (/super-admin)
Create/edit tenants.
Activate/deactivate tenants.
View revenue per tenant.
Manage subscription plans (Starter/Pro/Agency).
7) Security
JWT protected admin routes.
Tenant‑scoped queries.
Rate limiting per tenant.
Feature gating based on plan.
Usage tracking per day.