

# Add Paddle International Payment System

## Overview
Add Paddle as an international payment gateway alongside the existing bKash merchant system. This includes admin configuration, a new edge function for Paddle checkout + webhook handling, and UI updates on both payment pages.

## Architecture

```text
Admin Settings          Edge Function              Client UI
┌──────────────┐    ┌───────────────────┐    ┌──────────────────┐
│ Paddle Config │───>│ paddle-payment    │<───│ "Pay with Paddle"│
│ (merchant_    │    │  - create checkout│    │  button on       │
│  config table)│    │  - webhook verify │    │  PaymentPage &   │
└──────────────┘    │  - status check   │    │  PublicPayment   │
                    └───────────────────┘    └──────────────────┘
```

## Changes

### 1. Database: No schema changes needed
The existing `merchant_config` table already supports multiple providers. Paddle config will be stored as a new row with `provider = 'paddle'` using the existing columns:
- `app_key` → Vendor ID
- `app_secret` → API Key  
- `username` → Public Key (for webhook signature verification)
- `password` → unused (empty)
- `is_live` / `is_enabled` → environment & toggle
- `base_url` → Paddle API URL

A corresponding `payment_methods` row with `category = 'international'` will be synced on save (same pattern as bKash).

### 2. Admin UI — `src/pages/admin/PaymentSettings.tsx`
- Add a third tab: **"International Payments"** with a Globe icon
- Add Paddle configuration card (same pattern as bKash):
  - Fields: Vendor ID, API Key, Public Key
  - Sandbox/Live toggle, Enable/Disable toggle
  - Logo upload
  - Save syncs to `payment_methods` table with `category = 'international'`

### 3. Edge Function — `supabase/functions/paddle-payment/index.ts`
- **`action: 'status'`** — Check if Paddle is configured & enabled
- **`action: 'create'`** — Generate a Paddle checkout pay link via Paddle API, store session in `bkash_payment_sessions` (reuse table, or create paddle-specific tracking — we'll reuse with a `provider` distinction via payment_method field)
- **`action: 'webhook'`** — Receive Paddle webhook, verify signature using Public Key, on `transaction.completed`: insert verified `invoice_payments` record and update invoice status
- Secrets needed: None beyond what's in `merchant_config` (credentials stored in DB, same as bKash pattern)

### 4. Client Payment Page — `src/pages/client/PaymentPage.tsx`
- Check Paddle status via edge function (same pattern as bKash status check)
- Show "Pay with Card / Global Payment" card when Paddle is enabled, with currency in USD
- "Pay with Paddle" button opens Paddle checkout overlay or redirects

### 5. Public Payment Page — `src/pages/PublicPaymentPage.tsx`
- Add "International Payment" category section alongside existing Merchant/Mobile/Bank sections
- Filter methods with `category === 'international'`
- When Paddle method selected and configured, show "Pay with Paddle" button instead of manual form

### 6. Paddle Callback Page — `src/pages/PaddleCallbackPage.tsx`
- New page at route `/paddle-callback` to handle post-checkout redirect
- Shows success/failure status and redirects appropriately

### 7. App Router — `src/App.tsx`
- Add route for `/paddle-callback`

## Files Modified/Created
- `src/pages/admin/PaymentSettings.tsx` — Add International tab + Paddle config
- `supabase/functions/paddle-payment/index.ts` — New edge function
- `src/pages/client/PaymentPage.tsx` — Add Paddle payment option
- `src/pages/PublicPaymentPage.tsx` — Add international payment section
- `src/pages/PaddleCallbackPage.tsx` — New callback page
- `src/App.tsx` — Add callback route

## Security
- Paddle webhook signature verified using Public Key in edge function
- All credentials stored server-side in `merchant_config` (not exposed to client)
- Edge function uses service role key to update payment records

