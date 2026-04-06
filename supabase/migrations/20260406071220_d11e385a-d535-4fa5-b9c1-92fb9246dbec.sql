select cron.schedule(
  'cleanup-old-chat-messages',
  '0 3 * * *',
  $$
  select
    net.http_post(
        url:='https://lpoxnpgwnlnohwtmqunz.supabase.co/functions/v1/cleanup-old-messages',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxwb3hucGd3bmxub2h3dG1xdW56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzMjA3ODAsImV4cCI6MjA5MDg5Njc4MH0.HgPwImxZk3XDxjRI5LWmEzK_qLqYh5tJxN6Ks8nevF0"}'::jsonb,
        body:='{}'::jsonb
    ) as request_id;
  $$
);