

# Payment Gateway System Upgrade

## Overview

Restructure payment management into a dedicated "Payment Settings" page with Merchant and Manual tabs, add bKash merchant configuration with secure credential storage, improve the public payment page with logos, copy buttons, and categorized methods (Mobile Banking vs Bank).

## Database Changes

### 1. Add columns to `payment_methods`
- `category` (text, default 'mobile_banking') — 'mobile_banking', 'bank', or 'merchant'
- `account_type` (text, default 'personal') — 'personal' or 'merchant' (for mobile banking)
- `logo_url` (text, default '') — uploaded logo/icon URL
- `bank_details` (jsonb, default '{}') — for bank methods: `{bank_name, account_name, branch_name, routing_number, swift_code}`

### 2. Add `merchant_config` table
- `id` uuid PK
- `provider` text unique not null (e.g. 'bkash')
- `app_key` text
- `app_secret` text
- `username` text
- `password` text
- `base_url` text default 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'
- `is_live` boolean default false
- `is_enabled` boolean default false
- `created_at` timestamptz default now()
- RLS: admin-only ALL

## Frontend Changes

### 1. New page: `src/pages/admin/PaymentSettings.tsx`

Two main tabs: **Merchant Payments** and **Manual Payments**.

**Merchant Payments tab:**
- List of supported merchants (bKash initially)
- Each shows status badge (Connected / Not Connected / Disabled)
- Click opens config form: App Key, App Secret, Username, Password, Base URL with Sandbox/Live toggle, Enable/Disable switch
- Save stores to `merchant_config` table
- "Test Connection" button placeholder

**Manual Payments tab:**
- Two sub-sections via inner tabs: **Mobile Banking** and **Bank Payment**
- Mobile Banking: shows bKash/Nagad/Rocket methods with account number, account type (Personal/Merchant), instructions, custom fields builder, logo upload
- Bank Payment: shows bank methods with bank name, account name, account number, branch, routing number, swift code, custom fields builder, logo upload
- Add/Edit/Delete for each with proper dialogs
- Each card shows logo, status (active/inactive toggle)

### 2. Update `src/pages/admin/PaymentManagement.tsx`
- Keep existing payment submissions view (the table of submitted payments with filters and approve/reject)
- Remove the "Payment Methods" tab (moved to PaymentSettings)
- Rename to just "Payment Submissions" focus

### 3. Update `src/components/dashboard/AdminSidebar.tsx`
- Add "Payment Settings" nav item with Settings icon, route `/admin/payment-settings`
- Keep "Payments" for submissions

### 4. Update `src/App.tsx`
- Add route `/admin/payment-settings` -> `PaymentSettings`

### 5. Update `src/pages/PublicPaymentPage.tsx`
- Categorize methods into sections: "Merchant Payment" (auto), "Mobile Banking", "Bank Transfer"
- Show logo next to each method name
- Add "Copy" button next to account numbers/bank details with "Copied!" feedback
- Separate visual treatment for merchant vs manual methods
- For merchant methods: if bKash is enabled in merchant_config, show "Pay with bKash" button (placeholder for API integration)

### 6. Logo upload support
- Use existing `payment-screenshots` bucket or create a `payment-logos` bucket
- Upload on method create/edit, store URL in `logo_url`

## Files Created/Modified

1. **Migration SQL** — add columns to payment_methods, create merchant_config table
2. **Create** `src/pages/admin/PaymentSettings.tsx` — new payment settings page
3. **Update** `src/pages/admin/PaymentManagement.tsx` — remove methods tab, keep submissions only
4. **Update** `src/components/dashboard/AdminSidebar.tsx` — add Payment Settings nav
5. **Update** `src/App.tsx` — add payment-settings route
6. **Update** `src/pages/PublicPaymentPage.tsx` — categorized methods, logos, copy buttons
7. **Update** `src/integrations/supabase/types.ts` — auto-updated after migration

## Technical Details

- Merchant credentials stored in `merchant_config` table (server-side only in future; for now admin-accessible via RLS)
- Copy-to-clipboard uses `navigator.clipboard.writeText()` with toast feedback
- Logo upload to a storage bucket, stored as public URL
- bKash merchant API integration is prepared but not live — shows configuration UI and "coming soon" for actual payment flow
- Category field on payment_methods enables clean separation in the public payment page

