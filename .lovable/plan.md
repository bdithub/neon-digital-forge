

# Fix Paddle Payment — "Forbidden" Error

## Root Cause

The Paddle API returns `"forbidden"` because the transaction creation request uses **inline pricing without a `product_id`**. Paddle Billing API requires a `product_id` reference even for inline/custom prices. The current code also sends invalid fields (`name`, `billing_cycle: null`, `trial_period: null`, `quantity` inside price) that Paddle doesn't accept for inline prices.

## Solution

### 1. Admin Settings — Add "Default Product ID" field
**File:** `src/pages/admin/PaymentSettings.tsx`
- Add a new input field **"Default Product ID"** in the Paddle config section
- Store it in `merchant_config.password` column (currently unused for Paddle)
- Add helper text: "Create a product in your Paddle dashboard and paste its ID here (e.g. `pro_...`)"
- Admin must create a generic product in Paddle dashboard (e.g. "Invoice Payment") and enter its ID

### 2. Fix Edge Function — Correct Paddle API request body
**File:** `supabase/functions/paddle-payment/index.ts`
- Read `product_id` from `config.password`
- Fix the transaction body to use correct Paddle Billing API v2 format:
  - Add `product_id` to the inline price
  - Remove invalid fields: `name`, `billing_cycle`, `trial_period`, `quantity` (inside price), `tax_mode`
  - Keep only: `description`, `product_id`, `unit_price`
- Add debug logging for the base URL and key prefix to help diagnose environment mismatches
- Return clear error if `product_id` is not configured

### 3. Redeploy Edge Function
Deploy updated `paddle-payment` function

## Files Modified
- `src/pages/admin/PaymentSettings.tsx` — Add Product ID field
- `supabase/functions/paddle-payment/index.ts` — Fix API request body

## Correct Paddle Transaction Body
```json
{
  "items": [{
    "price": {
      "description": "Invoice Payment - <invoice_id>",
      "product_id": "pro_xxx",
      "unit_price": {
        "amount": "500",
        "currency_code": "USD"
      }
    },
    "quantity": 1
  }],
  "custom_data": { "invoice_id": "...", "user_id": "..." }
}
```

