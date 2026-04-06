

# Fix Payment Status Behavior in Client Portal

## Problem
1. After manual payment, client sees "Make Payment" still — no pending state shown
2. After bKash payment redirect, user may lose session (logout)
3. No duplicate payment prevention
4. ThankYou page navigates away from client portal context

## Changes

### 1. `src/pages/client/ProjectDetail.tsx` — Smart Payment Status UI

Update the invoice section (lines 116-178) to check for pending payments and show contextual UI:

- **Fetch pending payments**: Query `invoice_payments` for any `pending` status records for this invoice
- **Conditional rendering**:
  - `invoice.status === 'paid'` → Show green "Payment Completed" card
  - Has pending payments → Show yellow "Payment Pending Approval" card with message: "Your payment is under review. Please wait for admin approval."
  - `invoice.status === 'unpaid'` or `'partial'` with no pending payments → Show "Make Payment" button
- **Disable duplicate**: If pending payment exists, hide the Make Payment button entirely

### 2. `src/pages/client/PaymentPage.tsx` — Fix Post-Payment Navigation

- After manual payment submission (line 112), navigate to `/client/projects/{projectId}` instead of `/thank-you` — keeps client in their portal, no session loss
- Show a success toast: "Payment submitted! Awaiting admin approval."
- Need to fetch project_id from the invoice data (already available via `invoice.projects`)

### 3. `src/pages/BkashCallbackPage.tsx` — Fix Post-bKash Navigation

- For logged-in users, redirect to `/client/dashboard` instead of `/thank-you` (lines ~60-70)
- bKash payments are auto-verified by the edge function, so status is already `paid` — no pending state needed

### 4. `src/pages/client/PaymentPage.tsx` — Prevent Duplicate Payment

- On load, check for existing `pending` payments for this invoice
- If found, show "Payment Pending" message and disable the form
- Block both manual and bKash payment options

### 5. `src/pages/ThankYouPage.tsx` — Add Login Link

- Add a "Go to Dashboard" link for logged-in users so they can easily return

## Technical Details

**New query in ProjectDetail.tsx:**
```typescript
const [pendingPayments, setPendingPayments] = useState<any[]>([]);
// In useEffect:
supabase.from('invoice_payments').select('id, status, amount')
  .eq('invoice_id', data.id).eq('status', 'pending')
  .then(({ data: pp }) => setPendingPayments(pp || []));
```

**Conditional logic:**
```typescript
const hasPendingPayment = pendingPayments.length > 0;
const showMakePayment = !isCancelled && invoice.status !== 'paid' && !secondPaymentLocked && !hasPendingPayment;
```

**Files modified:** 4 files
- `src/pages/client/ProjectDetail.tsx`
- `src/pages/client/PaymentPage.tsx`
- `src/pages/BkashCallbackPage.tsx`
- `src/pages/ThankYouPage.tsx`

No database changes needed — all logic uses existing tables and statuses.

