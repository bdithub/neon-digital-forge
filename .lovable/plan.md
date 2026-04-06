

# Chat Message Deletion, Auto Cleanup & Lead Retention

## Overview

Add message deletion for admins, automatic cleanup of old messages via a scheduled edge function, and a `leads` table to preserve customer contact data permanently. Add a "Message Retention" setting to the admin Chat Settings panel.

## Database Changes (1 Migration)

### New table: `leads`
```sql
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
create policy "Admin can manage leads" on public.leads for all to authenticated using (has_role(auth.uid(), 'admin')) with check (has_role(auth.uid(), 'admin'));
```

### Add retention setting to `chat_settings`
```sql
alter table public.chat_settings add column message_retention_days integer not null default 14;
```

### Add trigger: auto-create lead when a new chat is inserted
```sql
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
```

## New Edge Function: `cleanup-old-messages`

A Deno edge function that:
1. Reads `message_retention_days` from `chat_settings`
2. Deletes all rows from `chat_messages` where `created_at < now() - retention_days`
3. Optionally closes chats with no remaining messages
4. Returns count of deleted messages

Will be invoked via a `pg_cron` job running daily.

## File Changes

### 1. `src/pages/admin/LiveChat.tsx` — Message delete button

- Add a `Trash2` icon on hover for each message bubble (admin side only)
- On click, show an `AlertDialog` confirmation: "Are you sure you want to delete this message?"
- On confirm, delete from `chat_messages` table and remove from local state
- Also listen for `DELETE` events on `postgres_changes` to sync across tabs

### 2. `src/pages/admin/ChatSettings.tsx` — Retention setting + Leads tab

- Add a new tab "Data & Retention"
- Show "Message Retention Time" input (days, default 14)
- This value is saved to `chat_settings.message_retention_days`
- Show a read-only leads table with name, email, phone, source, date
- Add a "Export CSV" button that downloads leads as CSV

### 3. `src/hooks/useChatSettings.ts` — Add `message_retention_days` to type

- Add `message_retention_days: number` to `ChatSettings` type

### 4. `supabase/functions/cleanup-old-messages/index.ts` — Scheduled cleanup

- Uses service role key to bypass RLS
- Reads retention days from `chat_settings`, deletes old messages
- Logs deletion count

### 5. Schedule the cron job (via SQL insert tool)

```sql
select cron.schedule(
  'cleanup-old-chat-messages',
  '0 3 * * *',  -- daily at 3 AM UTC
  $$ select net.http_post(
    url:='https://lpoxnpgwnlnohwtmqunz.supabase.co/functions/v1/cleanup-old-messages',
    headers:='{"Content-Type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxwb3hucGd3bmxub2h3dG1xdW56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzMjA3ODAsImV4cCI6MjA5MDg5Njc4MH0.HgPwImxZk3XDxjRI5LWmEzK_qLqYh5tJxN6Ks8nevF0"}'::jsonb,
    body:='{}'::jsonb
  ) as request_id; $$
);
```

## Summary of Files

1. **Migration** — Create `leads` table, add `message_retention_days` column, create trigger
2. **Create** `supabase/functions/cleanup-old-messages/index.ts` — Daily cleanup function
3. **Update** `src/pages/admin/LiveChat.tsx` — Delete button per message with confirmation dialog
4. **Update** `src/pages/admin/ChatSettings.tsx` — Add "Data & Retention" tab with retention setting + leads table + CSV export
5. **Update** `src/hooks/useChatSettings.ts` — Add retention field to type
6. **Insert** cron schedule via SQL

