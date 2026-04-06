ALTER TABLE public.bkash_payment_sessions
  DROP CONSTRAINT bkash_payment_sessions_invoice_id_fkey,
  ADD CONSTRAINT bkash_payment_sessions_invoice_id_fkey
    FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE;