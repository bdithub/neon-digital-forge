
-- Add columns to invoices
ALTER TABLE public.invoices 
  ADD COLUMN IF NOT EXISTS payment_token text UNIQUE DEFAULT gen_random_uuid()::text,
  ADD COLUMN IF NOT EXISTS first_payment_amount numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_amount numeric NOT NULL DEFAULT 0;

-- Backfill payment_token for existing rows
UPDATE public.invoices SET payment_token = gen_random_uuid()::text WHERE payment_token IS NULL;
ALTER TABLE public.invoices ALTER COLUMN payment_token SET NOT NULL;

-- Add columns to payment_methods
ALTER TABLE public.payment_methods
  ADD COLUMN IF NOT EXISTS method_type text NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS custom_fields jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Add submitted_data to invoice_payments
ALTER TABLE public.invoice_payments
  ADD COLUMN IF NOT EXISTS submitted_data jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Add first_payment_amount to projects
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS first_payment_amount numeric NOT NULL DEFAULT 0;

-- Update auto_create_invoice to include first_payment_amount
CREATE OR REPLACE FUNCTION public.auto_create_invoice()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.invoices (project_id, client_id, total_amount, payment_type, first_payment_amount)
  VALUES (NEW.id, NEW.client_id, NEW.budget, NEW.payment_type, NEW.first_payment_amount);
  RETURN NEW;
END;
$function$;

-- Function to recalculate paid_amount on invoices when payments change
CREATE OR REPLACE FUNCTION public.recalc_paid_amount()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _invoice_id uuid;
  _total numeric;
  _invoice_amount numeric;
BEGIN
  _invoice_id := COALESCE(NEW.invoice_id, OLD.invoice_id);
  
  SELECT COALESCE(SUM(amount), 0) INTO _total
  FROM public.invoice_payments
  WHERE invoice_id = _invoice_id AND status = 'verified';
  
  SELECT total_amount INTO _invoice_amount
  FROM public.invoices WHERE id = _invoice_id;
  
  UPDATE public.invoices 
  SET paid_amount = _total,
      status = CASE 
        WHEN _total >= _invoice_amount THEN 'paid'::invoice_status
        WHEN _total > 0 THEN 'partial'::invoice_status
        ELSE 'unpaid'::invoice_status
      END
  WHERE id = _invoice_id;
  
  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- Create trigger for recalc
DROP TRIGGER IF EXISTS trg_recalc_paid ON public.invoice_payments;
CREATE TRIGGER trg_recalc_paid
  AFTER INSERT OR UPDATE OR DELETE ON public.invoice_payments
  FOR EACH ROW EXECUTE FUNCTION public.recalc_paid_amount();

-- RLS: anon SELECT on invoices by payment_token
CREATE POLICY "Anon can view invoices by token"
  ON public.invoices FOR SELECT TO anon
  USING (payment_token IS NOT NULL);

-- RLS: anon INSERT on invoice_payments
CREATE POLICY "Anon can submit payments"
  ON public.invoice_payments FOR INSERT TO anon
  WITH CHECK (true);

-- RLS: anon SELECT on payment_methods (active only)
CREATE POLICY "Anon can view active payment methods"
  ON public.payment_methods FOR SELECT TO anon
  USING (is_active = true);

-- RLS: anon SELECT on projects (for payment page joins)
-- Already exists for anon with tracking_id IS NOT NULL, but we need it for invoice joins too
-- The existing policy should work since projects linked to invoices have tracking_ids
