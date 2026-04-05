
-- Extend project_status enum
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'cancelled';
ALTER TYPE public.project_status ADD VALUE IF NOT EXISTS 'refunded';

-- Extend invoice_status enum
ALTER TYPE public.invoice_status ADD VALUE IF NOT EXISTS 'refunded';
ALTER TYPE public.invoice_status ADD VALUE IF NOT EXISTS 'partial_refund';

-- Add cancel columns to projects
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS cancel_reason text DEFAULT '',
  ADD COLUMN IF NOT EXISTS cancelled_by text DEFAULT '',
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;

-- Create expenses table
CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'other',
  notes text DEFAULT '',
  expense_date date NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage expenses" ON public.expenses FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create refunds table
CREATE TABLE public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  refund_type text NOT NULL DEFAULT 'full',
  reason text DEFAULT '',
  refunded_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage refunds" ON public.refunds FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Clients can view own refunds" ON public.refunds FOR SELECT TO authenticated
  USING (invoice_id IN (SELECT id FROM public.invoices WHERE client_id = auth.uid()));
