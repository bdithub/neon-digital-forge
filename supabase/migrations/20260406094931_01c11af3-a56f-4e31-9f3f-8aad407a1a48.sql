
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  rating integer not null default 5,
  message text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique(client_id, project_id)
);

alter table public.reviews enable row level security;

create policy "Clients can insert own reviews"
  on public.reviews for insert to authenticated
  with check (client_id = auth.uid());

create policy "Clients can view own reviews"
  on public.reviews for select to authenticated
  using (client_id = auth.uid());

create policy "Admins can manage reviews"
  on public.reviews for all to authenticated
  using (has_role(auth.uid(), 'admin'::app_role))
  with check (has_role(auth.uid(), 'admin'::app_role));
