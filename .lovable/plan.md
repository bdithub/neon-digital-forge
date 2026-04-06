

# Fix Project Delete: Foreign Key Constraint Error

## Problem

Deleting a project fails with: *"update or delete on table 'invoices' violates foreign key constraint 'bkash_payment_sessions_invoice_id_fkey'"*

The chain: `projects` -> `invoices` (CASCADE) -> but `bkash_payment_sessions.invoice_id` references `invoices(id)` with **NO CASCADE**, blocking the delete.

## Solution

**Database migration** to alter the foreign key on `bkash_payment_sessions.invoice_id` to add `ON DELETE CASCADE`:

```sql
ALTER TABLE public.bkash_payment_sessions
  DROP CONSTRAINT bkash_payment_sessions_invoice_id_fkey,
  ADD CONSTRAINT bkash_payment_sessions_invoice_id_fkey
    FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE;
```

No code changes needed. Single migration fixes the issue.

