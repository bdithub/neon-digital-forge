

# Advanced Payment System Upgrade

## Overview

Upgrade the payment system with unique public payment links, dynamic payment method fields, partial payment logic with milestone control, and bKash merchant integration readiness.

## Database Changes (Migration)

### 1. Add columns to `invoices`
- `payment_token` (text, unique, not null, default `gen_random_uuid()`) — unique token for public payment links
- `first_payment_amount` (numeric, default 0) — advance amount for partial payments
- `paid_amount` (numeric, default 0) — total verified amount paid so far

### 2. Add columns to `payment_methods`
- `method_type` (text, default 'manual') — 'manual' or 'merchant'
- `custom_fields` (jsonb, default '[]') — dynamic field definitions array, e.g. `[{"name":"trx_id","label":"Transaction ID","type":"text","required":true}]`

### 3. Update `invoice_payments`
- `submitted_data` (jsonb, default '{}') — stores dynamic field values submitted by client
- Remove rigid `payment_number` dependency (keep column for backward compat)

### 4. Add RLS policy for anonymous access to invoices by token
- `anon` SELECT on `invoices` WHERE `payment_token IS NOT NULL` (token-based lookup)
- `anon` INSERT on `invoice_payments` (public payment submissions)
- `anon` SELECT on `payment_methods` WHERE `is_active = true`

### 5. Update `auto_create_invoice` trigger
- Copy `first_payment_amount` from a new `projects.first_payment_amount` column into the invoice

### 6. Add `first_payment_amount` column to `projects` (numeric, default 0)

### 7. DB function to recalculate `paid_amount`
- Trigger on `invoice_payments` status change to update `invoices.paid_amount` with sum of verified payments

## Frontend Changes

### 1. New Public Payment Page: `src/pages/PublicPaymentPage.tsx`
- Route: `/pay/:token` (no auth required)
- Fetches invoice by `payment_token` using anon client
- Joins project info (title, tracking_id, progress) and payment methods
- Shows: project name, total amount, paid amount, due amount
- Partial payment logic:
  - If partial type and no payments yet: show first_payment_amount as amount to pay
  - If partial type, first payment done but progress < 100%: show "Remaining payment unlocked at 100% completion"
  - If partial type, first payment done and progress = 100%: show remaining amount
  - If full type: show full amount
- Dynamic form fields rendered from `payment_methods.custom_fields`
- File upload support for screenshot fields
- Submit inserts into `invoice_payments` with `submitted_data` JSON
- Redirects to `/thank-you` with tracking ID, paid amount, remaining amount

### 2. Update `src/pages/admin/ProjectList.tsx`
- Add `first_payment_amount` field when payment_type is "partial"
- Show payment link button that copies `/pay/{token}` URL

### 3. Update `src/pages/admin/PaymentManagement.tsx`
- Payment Methods tab: add edit/delete for existing methods
- Add `method_type` selector (Manual / Merchant)
- Add custom fields builder UI:
  - Add/remove field rows
  - Each row: field name, label, type (text/number/file/transaction_id), required toggle
- Payment Submissions tab: show `submitted_data` fields in expandable row
- Add filters by method and status

### 4. Update `src/pages/admin/InvoiceList.tsx`
- Show paid_amount vs total_amount columns
- Show "Copy Payment Link" button per invoice
- Show first_payment_amount for partial invoices

### 5. Update `src/pages/ThankYouPage.tsx`
- Show payment summary: amount paid, remaining balance
- Keep tracking ID and Track Project button

### 6. Update `src/App.tsx`
- Add route `/pay/:token` -> `PublicPaymentPage`

### 7. Update `src/pages/client/ProjectDetail.tsx`
- Show payment link
- Partial payment: show which step they're on, amounts paid/due
- Lock second payment until progress = 100%

## bKash Merchant Integration (Prepared, not live)

- When method_type is "merchant" and name is "bkash", show a placeholder UI indicating "bKash Merchant coming soon" or a button that will eventually trigger the bKash payment API
- The actual bKash merchant integration requires API credentials (app_key, app_secret) which the admin would need to provide — we prepare the UI and edge function skeleton but don't activate without credentials

## Files Created/Modified

1. **Migration SQL** — new columns, RLS policies, trigger updates
2. **Create** `src/pages/PublicPaymentPage.tsx` — public token-based payment page
3. **Update** `src/App.tsx` — add `/pay/:token` route
4. **Update** `src/pages/admin/PaymentManagement.tsx` — custom fields builder, edit/delete methods, filters
5. **Update** `src/pages/admin/ProjectList.tsx` — first_payment_amount field, payment link copy
6. **Update** `src/pages/admin/InvoiceList.tsx` — paid/due columns, payment link
7. **Update** `src/pages/ThankYouPage.tsx` — payment summary
8. **Update** `src/pages/client/ProjectDetail.tsx` — payment stage display

## Technical Details

- Payment token uses `gen_random_uuid()` for security (128-bit random, unguessable)
- Custom fields stored as JSONB array: `[{name, label, type, required}]`
- Dynamic form rendering maps field types to Input (text/number), file Input, or dedicated TrxID input
- `paid_amount` on invoices is auto-updated via a DB trigger when payment status changes to 'verified'
- Partial payment amount validation: client-side enforces exact first_payment_amount or remaining amount
- Anonymous RLS policies scoped tightly: only SELECT by token, INSERT payments only for valid invoice_ids

