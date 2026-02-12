# QA Test Cases

## A) Tenant & Locale
1. **Locale redirect**
   - Open `/`
   - Expected: redirects to `/en` or `/gu` based on `Accept-Language`.
2. **Locale switcher**
   - Click EN/GU switcher
   - Expected: language updates, URL changes to `/en` or `/gu`.
3. **Tenant resolution**
   - Use tenant domain/subdomain
   - Expected: branding changes (logo, name, color).

## B) Lead Capture
1. **Valid lead**
   - Submit name + email
   - Expected: 201, lead created, email sent, redirect to `/thank-you`.
2. **Duplicate lead**
   - Submit same email + source again
   - Expected: response with message “Ebook already sent”.
3. **Validation**
   - Missing email / invalid email
   - Expected: 400 with field errors.
4. **Rate limit**
   - Submit > rate limit within 1 min
   - Expected: 429.
5. **Lead limit**
   - Set max leads low in tenant/plan
   - Expected: 403 when limit reached.

## C) Emails
1. **Ebook email**
   - On lead creation
   - Expected: branded email with invoice number (if paid) and correct locale.
2. **Follow-up emails**
   - Trigger cron
   - Expected: Day 2/5/7 sequence, updates followUpStep and lastEmailSentAt.

## D) Payments
1. **Create order**
   - Click Buy Now
   - Expected: order created.
2. **Verify payment**
   - Use Razorpay test payment
   - Expected: `/api/payment/verify` returns success, order status PAID, invoice generated, email sent.
3. **Payment failure**
   - Simulate payment failure
   - Expected: UI shows error, no order marked PAID.

## E) Admin (Tenant)
1. **Login**
   - `/admin/login`
   - Expected: sets admin cookie, redirect to `/admin/leads`.
2. **Leads page**
   - Verify listing, follow-up status, language column
3. **Orders page**
   - Verify payment status, invoice column, invoice download.
4. **Tenant page**
   - Update ebook details, upload PDF
   - Expected: URL updates.

## F) Super Admin
1. **Login**
   - `/super-admin/login`
2. **Create tenant**
   - Create with slug/domain
3. **Activate/deactivate**
   - Toggle status
4. **Plans**
   - Create plan, activate/deactivate
5. **Revenue**
   - Revenue displays per tenant

