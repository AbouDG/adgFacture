-- 0001_init_schema.sql
-- IziFacture core PostgreSQL schema (FCFA integer amounts in bigint, no VAT)

create schema if not exists private;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'member_role') then
    create type public.member_role as enum ('owner', 'admin', 'member');
  end if;
  if not exists (select 1 from pg_type where typname = 'invoice_status') then
    create type public.invoice_status as enum ('draft', 'sent', 'paid', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_method') then
    create type public.payment_method as enum (
      'cash',
      'bank_transfer',
      'wave',
      'orange_money',
      'mtn_momo',
      'moov_money',
      'cheque',
      'other'
    );
  end if;
end
$$;

-- User profiles synced from auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  notify_overdue boolean not null default true,
  notify_payments boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Companies (UEMOA / XOF)
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default 'Dakar',
  country text not null default 'Sénégal',
  tax_id text not null default '',
  rccm text not null default '',
  logo_path text,
  currency text not null default 'XOF',
  invoice_prefix text not null default 'FAC',
  payment_terms_days integer not null default 30 check (payment_terms_days between 1 and 365),
  default_notes text not null default 'Merci pour votre confiance. Règlement par Wave Business, Orange Money ou virement bancaire.',
  payment_info jsonb not null default '{"wave": "", "orange_money": "", "bank": ""}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Company membership (solo MVP, team-ready)
create table if not exists public.company_members (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'owner',
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create index if not exists company_members_user_id_idx
  on public.company_members (user_id);

-- Clients
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default 'Dakar',
  country text not null default 'Sénégal',
  tax_id text not null default '',
  notes text not null default '',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_company_id_idx
  on public.clients (company_id);

-- Products & services catalog
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  description text not null default '',
  unit text not null default 'unité',
  unit_price bigint not null default 0 check (unit_price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_company_id_idx
  on public.products (company_id);

-- Sequential invoice counters per company and year
create table if not exists public.invoice_counters (
  company_id uuid not null references public.companies(id) on delete cascade,
  year integer not null,
  last_number integer not null default 0 check (last_number >= 0),
  primary key (company_id, year)
);

-- Invoices (FCFA integers, no VAT)
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  number text,
  status public.invoice_status not null default 'draft',
  issue_date date not null default current_date,
  due_date date not null,
  subject text not null default 'Prestation de services',
  notes text not null default '',
  discount bigint not null default 0 check (discount >= 0),
  subtotal bigint not null default 0 check (subtotal >= 0),
  total bigint not null default 0 check (total >= 0),
  amount_paid bigint not null default 0 check (amount_paid >= 0),
  currency text not null default 'XOF',
  client_snapshot jsonb,
  company_snapshot jsonb,
  public_token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  sent_at timestamptz,
  paid_at timestamptz,
  cancelled_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint invoices_company_number_unique unique (company_id, number),
  constraint invoices_due_after_issue check (due_date >= issue_date)
);

create index if not exists invoices_company_id_idx
  on public.invoices (company_id);

create index if not exists invoices_company_status_idx
  on public.invoices (company_id, status);

create index if not exists invoices_company_due_date_idx
  on public.invoices (company_id, due_date);

create index if not exists invoices_client_id_idx
  on public.invoices (client_id);

-- Invoice line items
create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  position integer not null default 0,
  description text not null,
  quantity numeric(12, 2) not null default 1 check (quantity >= 0),
  unit text not null default '',
  unit_price bigint not null default 0 check (unit_price >= 0),
  line_total bigint not null default 0 check (line_total >= 0)
);

create index if not exists invoice_items_invoice_id_idx
  on public.invoice_items (invoice_id);

create index if not exists invoice_items_company_id_idx
  on public.invoice_items (company_id);

-- Payments (supports partial and full payments)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  amount bigint not null check (amount > 0),
  paid_on date not null default current_date,
  method public.payment_method not null default 'wave',
  reference text not null default '',
  note text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists payments_invoice_id_idx
  on public.payments (invoice_id);

create index if not exists payments_company_id_idx
  on public.payments (company_id);

create index if not exists payments_company_paid_on_idx
  on public.payments (company_id, paid_on);
