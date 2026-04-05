

# Fix bKash Merchant Payment — Remove "Coming Soon", Add Live Payment Flow

## Overview

There is no bKash edge function yet, so we need to create the full bKash Tokenized Payment flow via a Supabase Edge Function, then update the public payment page to check merchant config status and enable the "Pay Now" button when credentials are configured.

## Changes

### 1. Create Edge Function: `supabase/functions/bkash-payment/index.ts`

Handles three actions:
- **create**: Calls bKash Grant Token API, then Create Payment API. Returns the `bkashURL` for redirect.
- **callback**: Called after bKash redirects back. Calls Execute Payment API, records the payment in `invoice_payments`, returns success/fail.

Flow:
1. Read bKash credentials from `merchant_config` table (using service role)
2. Grant Token -> Create Payment -> return redirect URL
3. On callback: Execute Payment -> insert into `invoice_payments` -> redirect to thank-you page

### 2. Update `src/pages/PublicPaymentPage.tsx`

- Fetch `merchant_config` for bKash to check if `is_enabled` and credentials are configured
- Replace the static merchant section (lines 356-366):
  - If bKash is enabled+configured: show "Instant & Secure Payment via bKash", enabled "Pay Now" button, green status dot
  - If not configured: show "API integration coming soon", disabled button, red status dot
- On "Pay Now" click: call the `bkash-payment` edge function with `action: 'create'`, invoice_id, amount, then redirect to the returned `bkashURL`

### 3. Create callback route + page: `src/pages/BkashCallbackPage.tsx`

- Route: `/bkash-callback`
- Reads `paymentID` and `status` from URL query params
- Calls edge function with `action: 'callback'` to execute payment
- Shows success/failure and redirects to thank-you page

### 4. Update `src/App.tsx`

- Add route `/bkash-callback` -> `BkashCallbackPage`

## Files Created/Modified

1. **Create** `supabase/functions/bkash-payment/index.ts` — bKash tokenized payment edge function
2. **Update** `src/pages/PublicPaymentPage.tsx` — dynamic merchant status check, functional Pay Now button
3. **Create** `src/pages/BkashCallbackPage.tsx` — handles bKash payment callback
4. **Update** `src/App.tsx` — add callback route

## Technical Details

- bKash Tokenized API flow: Grant Token -> Create Payment -> (user pays on bKash) -> Execute Payment
- Credentials fetched server-side from `merchant_config` table using service role key
- Callback URL points to the app's `/bkash-callback` route with query params
- The edge function uses `is_live` flag to switch between sandbox and production base URLs
- Status check on public page: query `merchant_config` where `provider = 'bkash'` and `is_enabled = true` with non-empty `app_key`

