create type public.app_role as enum ('admin', 'user');
create type public.order_status as enum ('PENDING', 'APPROVED', 'REJECTED');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  full_name text not null,
  email text not null,
  bank_reference text not null,
  slip_path text not null,
  language text not null default 'en',
  status public.order_status not null default 'PENDING',
  download_token text unique,
  token_expires_at timestamptz,
  download_count integer not null default 0,
  max_downloads integer not null default 5,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_email_idx on public.orders (email);
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins can read orders" on public.orders
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.product_files (
  id integer primary key default 1 check (id = 1),
  file_path text not null,
  file_name text not null,
  content_type text not null,
  size_bytes bigint not null,
  updated_at timestamptz not null default now()
);
grant select on public.product_files to authenticated;
grant all on public.product_files to service_role;
alter table public.product_files enable row level security;
create policy "Admins can read product file" on public.product_files
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Atomically uses one download of an approved, unexpired order. Returns the row when allowed.
create or replace function public.consume_download(_token text)
returns setof public.orders
language sql
security definer
set search_path = public
as $$
  update public.orders
     set download_count = download_count + 1
   where download_token = _token
     and status = 'APPROVED'
     and token_expires_at > now()
     and download_count < max_downloads
  returning *
$$;
revoke execute on function public.consume_download(text) from public, anon, authenticated;
grant execute on function public.consume_download(text) to service_role;

-- The first account to claim becomes the admin; later claims are refused.
create or replace function public.claim_first_admin(_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(884201);
  if exists (select 1 from public.user_roles where role = 'admin') then
    return false;
  end if;
  insert into public.user_roles (user_id, role) values (_user_id, 'admin');
  return true;
end
$$;
revoke execute on function public.claim_first_admin(uuid) from public, anon, authenticated;
grant execute on function public.claim_first_admin(uuid) to service_role;