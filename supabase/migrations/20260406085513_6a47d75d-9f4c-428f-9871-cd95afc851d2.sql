create table public.bkash_payment_sessions (
  id uuid primary key default gen_random_uuid(),
  payment_id text not null,
  invoice_id uuid not null references public.invoices(id),
  amount numeric not null,
  user_id uuid references auth.users(id),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
alter table public.bkash_payment_sessions enable row level security;
create policy "Service role only" on public.bkash_payment_sessions for all using (false);