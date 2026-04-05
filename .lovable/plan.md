

# Agency Financial System Upgrade

## Overview

Add project cancellation with refunds, expense management, and a unified accounting ledger to the Agency Management System. This requires database schema changes, new pages, and updates to existing components.

## Database Changes

### 1. Extend `project_status` enum
Add `cancelled` and `refunded` values.

### 2. Extend `invoice_status` enum
Add `refunded` and `partial_refund` values.

### 3. New table: `expenses`
| Column | Type | Default |
|--------|------|---------|
| id | uuid PK | gen_random_uuid() |
| title | text | required |
| amount | numeric | 0 |
| category | text | 'other' |
| notes | text | '' |
| expense_date | date | now() |
| created_at | timestamptz | now() |

RLS: admin-only ALL.

### 4. New table: `refunds`
| Column | Type | Default |
|--------|------|---------|
| id | uuid PK | gen_random_uuid() |
| invoice_id | uuid FK -> invoices | required |
| project_id | uuid FK -> projects | required |
| amount | numeric | 0 |
| refund_type | text | 'full' (full/partial) |
| reason | text | '' |
| refunded_by | uuid | auth.uid() |
| created_at | timestamptz | now() |

RLS: admin-only ALL; clients can view own (via invoice_id -> invoices.client_id).

### 5. Add columns to `projects`
- `cancel_reason` text default ''
- `cancelled_by` text default '' (stores 'admin' or 'client')
- `cancelled_at` timestamptz nullable

### 6. New view: `transaction_ledger` (or computed client-side)
Union of verified payments (income +), refunds (-), and expenses (-) with type, amount, reference, and date.

## Frontend Changes

### 1. Update `StatusBadge.tsx`
Add `cancelled`, `refunded`, `partial_refund` status styles (red/orange tones).

### 2. Update `ProjectList.tsx` (Admin)
- Add `cancelled` to status dropdown in edit dialog
- Add "Cancel Project" button per row (opens dialog with reason field)
- On cancel: update project status to `cancelled`, set cancel fields
- Add "Refund" button (visible when project has payments and is cancelled)
- Refund dialog: show paid amount, choose full/partial, enter amount, confirm
- On refund: insert into `refunds`, update invoice status to `refunded`/`partial_refund`, update project status to `refunded` if full

### 3. Update `ProjectDetail.tsx` (Client)
- Show cancelled/refunded status with reason and date
- Hide "Make Payment" button for cancelled/refunded projects
- Show refund info if applicable

### 4. Create `src/pages/admin/ExpenseManagement.tsx`
- Table of expenses with add/edit/delete
- Fields: title, amount, category (dropdown: Hosting, Ads, Tools, Salary, Office, Other), date, notes
- Filter by category and date range

### 5. Rewrite `AccountingDashboard.tsx`
- Summary cards: Total Income (green), Total Expenses (red), Total Refunds (red), Net Balance
- Compute from: verified payments (income), expenses table (expenses), refunds table (refunds)
- Transaction history table below: unified ledger showing all entries sorted by date
  - Type badge (Income green, Expense red, Refund orange)
  - Amount with +/- prefix
  - Reference (project title or expense title)
  - Date

### 6. Update `AdminSidebar.tsx`
- Add "Expenses" nav item with Receipt icon, route `/admin/expenses`

### 7. Update `App.tsx`
- Add routes: `/admin/expenses` -> ExpenseManagement

## Files Created/Modified

1. **Migration SQL** — extend enums, create `expenses` and `refunds` tables, add cancel columns to projects
2. **Update** `src/components/dashboard/StatusBadge.tsx` — add cancelled/refunded styles
3. **Update** `src/pages/admin/ProjectList.tsx` — cancel + refund functionality
4. **Update** `src/pages/client/ProjectDetail.tsx` — show cancel/refund status
5. **Create** `src/pages/admin/ExpenseManagement.tsx` — expense CRUD
6. **Rewrite** `src/pages/admin/AccountingDashboard.tsx` — full accounting with ledger
7. **Update** `src/components/dashboard/AdminSidebar.tsx` — add Expenses nav
8. **Update** `src/App.tsx` — add expenses route
9. **Update** `src/integrations/supabase/types.ts` — auto-updated after migration

## Technical Notes

- Net Balance = SUM(verified payments) - SUM(refunds) - SUM(expenses), computed client-side from three queries
- Transaction ledger is a client-side union of three data sources, sorted by date descending
- Refund processing does NOT trigger the existing `recalc_paid_amount` trigger — refunds are tracked separately to preserve the audit trail of what was actually paid vs refunded
- The `cancelled` project status prevents further payments via existing milestone logic checks

