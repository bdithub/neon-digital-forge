
-- Create leads table
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  source text not null default 'chat',
  chat_id uuid,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
create policy "Admin can manage leads" on public.leads for all to authenticated using (public.has_role(auth.uid(), 'admin'::app_role)) with check (public.has_role(auth.uid(), 'admin'::app_role));

-- Add retention setting
alter table public.chat_settings add column message_retention_days integer not null default 14;

-- Create trigger to auto-create lead from chat
create or replace function public.auto_create_lead_from_chat()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.leads (name, email, phone, source, chat_id)
  values (NEW.guest_name, NEW.guest_email, NEW.guest_phone, 'chat', NEW.id);
  return NEW;
end;
$$;

create trigger on_chat_created after insert on public.chats
  for each row execute function public.auto_create_lead_from_chat();
