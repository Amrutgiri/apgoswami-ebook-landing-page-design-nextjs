# Ebook SaaS Platform

Multi-tenant ebook landing + lead capture + payments + admin dashboards + email automation.

## 1) Quick Start
1. Install deps:
```bash
npm install --legacy-peer-deps
```

2. Configure `.env.local` (see **Environment Variables**).

3. Seed a tenant:
```bash
node scripts/seed-tenant.js
```

4. Run dev:
```bash
npm run dev
```

App routes:
- `http://localhost:3000/en`
- `http://localhost:3000/gu`

## 2) Environment Variables
Required (minimum):
```
MONGODB_URI=
ADMIN_EMAIL=
ADMIN_PASSWORD=
ADMIN_JWT_SECRET=
SUPER_ADMIN_EMAIL=
SUPER_ADMIN_PASSWORD=
SUPER_ADMIN_JWT_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
PAYMENT_AMOUNT=39
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="Your Brand <you@domain.com>"
EBOOK_DOWNLOAD_URL=https://yourdomain.com/ebook.pdf
SITE_URL=https://yourdomain.com
CRON_SECRET=
```

Optional:
```
MAX_FOLLOWUP_EMAILS=3
```

## 3) Tenant Setup
Tenant is resolved by domain or subdomain.
- `domain` match: `tenant.domain`
- subdomain match: `tenant.slug`

Seed a tenant using `.env.local` values:
```
TENANT_NAME=Focused Reader
TENANT_SLUG=default
TENANT_DOMAIN=example.com
TENANT_PRIMARY_COLOR=#0f172a
TENANT_EBOOK_TITLE=The Focused Reader
TENANT_SENDER_NAME=Focused Reader
TENANT_SUPPORT_EMAIL=support@domain.com
```

Then:
```bash
node scripts/seed-tenant.js
```

## 4) Main Features
### Landing + Leads
- `/[locale]` dynamic routing (`en`, `gu`)
- Lead capture → `POST /api/leads`
- Rate-limited per tenant + IP
- Feature gating via `tenant.featureLimits` / `plan.featureLimits`
- Lead limit via `tenant.maxLeads` or `plan.maxLeads`

### Payments
- Create order: `POST /api/payment/create-order`
- Verify: `POST /api/payment/verify`
- Stores Order + Payment + Invoice details

### Emails
- Ebook email with invoice PDF attachment
- Follow-up sequence (Day 2, Day 5, Day 7)

### Admin (tenant)
- `/admin/login`
- `/admin/leads` (follow-up status + resend)
- `/admin/orders` (invoice download + export)
- `/admin/tenant` (manage ebook + upload)

### Super Admin
- `/super-admin/login`
- `/super-admin` (tenants, revenue, activation)
- `/super-admin/plans` (create/activate plans)

## 5) Cron
Follow-up processing:
```
POST /api/cron/follow-up
Header: x-cron-secret: <CRON_SECRET>
```

## 6) CSV Exports
- Leads: `GET /api/admin/leads/export`
- Orders: `GET /api/admin/orders/export`

## 7) Tests & QA
See `TESTCASES.md`.

