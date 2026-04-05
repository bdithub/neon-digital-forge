

# Fix: Show Merchant Payment Methods on Payment Page

## Problem
The public payment page filters methods by `category === 'merchant'`, but the admin PaymentSettings page never creates `payment_methods` rows with `category: 'merchant'`. Merchant config is stored separately in `merchant_config` table. So merchant methods never appear on the payment page.

## Solution

Two changes needed:

### 1. PaymentSettings.tsx — Add logo upload to merchant config + auto-create a `payment_methods` row

When admin saves bKash merchant config with `is_enabled: true`, also upsert a row into `payment_methods` with:
- `name`: "bKash" 
- `category`: "merchant"
- `method_type`: "merchant"
- `is_active`: matches `is_enabled`
- `logo_url`: from uploaded logo
- `account_number`: "" (not applicable for merchant)
- `custom_fields`: [] (no manual fields needed)

Add a logo upload input to the bKash merchant config section. On save, upload logo to `payment-logos` bucket and store URL.

When `is_enabled` is toggled off, set the corresponding `payment_methods` row `is_active: false`.

### 2. PublicPaymentPage.tsx — Enhanced merchant method display

Update the merchant methods section to:
- Show "Recommended" badge on merchant methods
- Auto-select the first merchant method by default (if available)
- Show "Instant Payment" tag on merchant cards
- Add neon glow border effect on merchant cards
- Show "Pay Now" button instead of the generic "Coming soon" placeholder (still placeholder action, but better UI)
- Fetch `merchant_config` status via a check: if a merchant method exists in `payment_methods` with `category: 'merchant'` and `is_active: true`, display it

### Files Modified

1. **`src/pages/admin/PaymentSettings.tsx`** — Add logo upload field to bKash config, sync `payment_methods` row on save
2. **`src/pages/PublicPaymentPage.tsx`** — Default-select merchant method, add "Recommended" badge, "Instant Payment" tag, improved merchant card styling with neon glow

### Technical Notes
- No database migration needed — `payment_methods` table already has `category` and `logo_url` columns
- The sync approach: on merchant config save, upsert `payment_methods` WHERE `category = 'merchant' AND name = 'bKash'`
- Logo stored in existing `payment-logos` public bucket

