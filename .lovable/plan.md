

# Fix bKash Payment for Logged-in Clients

## Problem

The current bKash flow breaks when a logged-in client initiates payment because:
1. The callback URL passes `invoice_id` as a query param, but after bKash redirects back, the user's Supabase session may be lost (cross-domain redirect clears cookies/storage)
2. The callback page tries to fetch invoice data using the anon client (which requires RLS auth), potentially failing
3. The `client/PaymentPage.tsx` has no bKash integration at all -- only the public payment page does

## Solution: Token-based Session-independent Payment Flow

### 1. New DB Table: `bkash_payment_sessions` (Migration)

Store payment context server-side so the callback doesn't depend on browser session:

```sql
create table public.bkash_payment_sessions (
  id uuid primary key default gen_random_uuid(),
  payment_id text not null,
  invoice_id uuid not null references invoices(id),
  amount numeric not null,
  user_id uuid references auth.users(id),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
alter table public.bkash_payment_sessions enable row level security;
create policy "Service role only" on public.bkash_payment_sessions for all using (false);
```

RLS blocks all client access -- only the edge function (service role) reads/writes this table.

### 2. Update Edge Function: `supabase/functions/bkash-payment/index.ts`

**On `create` action:**
- After creating the bKash payment, insert a row into `bkash_payment_sessions` with `payment_id`, `invoice_id`, `amount`, `user_id` (optional)
- Return the `bkashURL` and `paymentID` as before

**On `callback` action:**
- Look up `bkash_payment_sessions` by `paymentID` to get `invoice_id` (no longer need it from query params)
- Execute bKash payment via API
- Record in `invoice_payments` using service role
- Update session status to `completed` or `failed`
- Return success with `invoice_id` included in response (so frontend can redirect)

**On `status` action:** No change needed.

### 3. Update `src/pages/PublicPaymentPage.tsx` (line ~390)

- Change callback URL to only include `paymentID` (remove `invoice_id` from URL since it's now stored server-side)
- The rest of the bKash button logic stays the same

### 4. Update `src/pages/BkashCallbackPage.tsx`

- Remove dependency on `invoice_id` query param
- Pass only `paymentID` to the edge function callback action
- The edge function now returns `invoice_id` in its response, use that to fetch tracking ID and redirect
- Add a "Retry" button on failure that links back to the payment page
- Add a "Go Back to Payment" link using `payment_token` from the invoice

### 5. Update `src/pages/client/PaymentPage.tsx`

- Add bKash merchant payment support (similar to PublicPaymentPage):
  - Check bKash status via edge function
  - Show "Pay Now" button for bKash when configured
  - Use the same callback URL pattern
  - This makes bKash work from the logged-in client dashboard too

### 6. Sandbox/Live Toggle

The toggle already exists in `PaymentSettings.tsx` via the `is_live` field on `merchant_config`. The edge function already reads this to pick the correct base URL. No additional work needed.

## Summary of Changes

| File | Change |
|------|--------|
| **Migration** | Create `bkash_payment_sessions` table |
| **`bkash-payment/index.ts`** | Store/lookup payment sessions server-side |
| **`BkashCallbackPage.tsx`** | Remove session dependency, use paymentID-only lookup |
| **`PublicPaymentPage.tsx`** | Simplify callback URL (drop invoice_id param) |
| **`client/PaymentPage.tsx`** | Add bKash merchant payment button |

