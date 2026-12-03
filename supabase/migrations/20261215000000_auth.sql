-- Admin authentication: admin users and opaque login sessions.
-- Same row shape as the other tables; only the server, using the secret key, may touch them.
create table if not exists public.admins (like public.staff including all);
create table if not exists public.sessions (like public.staff including all);

do $$
declare t text;
begin
  foreach t in array array['admins', 'sessions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant all on table public.%I to service_role', t);
  end loop;
end $$;
