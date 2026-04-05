
DROP POLICY IF EXISTS "Anon can submit payments" ON public.invoice_payments;
CREATE POLICY "Anon can submit payments"
  ON public.invoice_payments FOR INSERT TO anon
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.invoices WHERE id = invoice_id AND payment_token IS NOT NULL)
  );
