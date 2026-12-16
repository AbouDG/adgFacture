-- 0002_functions_triggers_rls.sql
-- Triggers, RPCs, effective_status view, and strict multi-tenant RLS policies

-- 1. updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

drop trigger if exists clients_set_updated_at on public.clients;
create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists invoices_set_updated_at on public.invoices;
create trigger invoices_set_updated_at
  before update on public.invoices
  for each row execute function public.set_updated_at();

-- 2. Private membership helper for RLS (checks auth.uid() explicitly)
create or replace function private.is_company_member(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_members cm
    where cm.company_id = target_company_id
      and cm.user_id = (select auth.uid())
  );
$$;

grant usage on schema private to authenticated;
revoke all on function private.is_company_member(uuid) from public, anon;
grant execute on function private.is_company_member(uuid) to authenticated;

-- 3. Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Atomic onboarding RPC: creates company + owner membership
create or replace function public.create_company_with_owner(
  p_name text,
  p_owner_name text default '',
  p_email text default '',
  p_phone text default '',
  p_address text default '',
  p_city text default 'Dakar',
  p_country text default 'Sénégal',
  p_tax_id text default '',
  p_rccm text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_company_id uuid;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentification requise';
  end if;

  if nullif(trim(p_name), '') is null then
    raise exception 'Le nom de l''entreprise est obligatoire';
  end if;

  insert into public.companies (
    name, owner_name, email, phone, address, city, country, tax_id, rccm
  )
  values (
    trim(p_name),
    coalesce(trim(p_owner_name), ''),
    coalesce(trim(p_email), ''),
    coalesce(trim(p_phone), ''),
    coalesce(trim(p_address), ''),
    coalesce(nullif(trim(p_city), ''), 'Dakar'),
    coalesce(nullif(trim(p_country), ''), 'Sénégal'),
    coalesce(trim(p_tax_id), ''),
    coalesce(trim(p_rccm), '')
  )
  returning id into v_company_id;

  insert into public.company_members (company_id, user_id, role)
  values (v_company_id, v_user_id, 'owner');

  return v_company_id;
end;
$$;

revoke all on function public.create_company_with_owner(text, text, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.create_company_with_owner(text, text, text, text, text, text, text, text, text) to authenticated;

-- 5. Sequential invoice numbering per company + year (row-locked upsert)
create or replace function private.allocate_invoice_number(
  p_company_id uuid,
  p_year integer
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prefix text;
  v_seq integer;
begin
  select upper(coalesce(nullif(trim(invoice_prefix), ''), 'FAC'))
    into v_prefix
    from public.companies
   where id = p_company_id;

  insert into public.invoice_counters (company_id, year, last_number)
  values (p_company_id, p_year, 1)
  on conflict (company_id, year)
  do update set last_number = public.invoice_counters.last_number + 1
  returning last_number into v_seq;

  return v_prefix || '-' || p_year::text || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

revoke all on function private.allocate_invoice_number(uuid, integer) from public, anon, authenticated;

-- 6. Prevent modifying locked (paid) invoices
create or replace function public.enforce_paid_invoice_lock()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'paid' then
    if new.status <> 'paid'
       or new.client_id <> old.client_id
       or new.issue_date <> old.issue_date
       or new.due_date <> old.due_date
       or new.subject <> old.subject
       or new.discount <> old.discount
       or new.subtotal <> old.subtotal
       or new.total <> old.total
       or new.amount_paid <> old.amount_paid then
      raise exception 'Une facture déjà payée est verrouillée et ne peut plus être modifiée';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists invoices_paid_lock on public.invoices;
create trigger invoices_paid_lock
  before update on public.invoices
  for each row execute function public.enforce_paid_invoice_lock();

-- 7. Sync payments -> invoices.amount_paid & status (prevents overpayment)
create or replace function public.sync_invoice_payments()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice_id uuid;
  v_inv_total bigint;
  v_inv_status public.invoice_status;
  v_paid_sum bigint;
begin
  v_invoice_id := coalesce(new.invoice_id, old.invoice_id);

  select total, status
    into v_inv_total, v_inv_status
    from public.invoices
   where id = v_invoice_id
   for update;

  if not found then
    return null;
  end if;

  if tg_op = 'INSERT' and v_inv_status = 'paid' then
    raise exception 'Cette facture est déjà payée intégralement';
  end if;

  select coalesce(sum(amount), 0)::bigint
    into v_paid_sum
    from public.payments
   where invoice_id = v_invoice_id;

  if v_paid_sum > v_inv_total then
    raise exception 'Le montant encaissé (%) dépasse le total de la facture (%)', v_paid_sum, v_inv_total;
  end if;

  update public.invoices
     set amount_paid = v_paid_sum,
         status = case
           when v_inv_status = 'cancelled' then 'cancelled'::public.invoice_status
           when v_inv_total > 0 and v_paid_sum >= v_inv_total then 'paid'::public.invoice_status
           when v_inv_status = 'draft' and v_paid_sum = 0 then 'draft'::public.invoice_status
           else 'sent'::public.invoice_status
         end,
         paid_at = case
           when v_inv_total > 0 and v_paid_sum >= v_inv_total then coalesce(paid_at, now())
           else null
         end
   where id = v_invoice_id;

  return null;
end;
$$;

drop trigger if exists payments_sync_invoice on public.payments;
create trigger payments_sync_invoice
  after insert or delete on public.payments
  for each row execute function public.sync_invoice_payments();

-- 8. Transactional RPC to save/validate an invoice (recalculates totals in SQL, no VAT)
create or replace function public.save_invoice(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_invoice_id uuid;
  v_company_id uuid;
  v_client_id uuid;
  v_mode text;
  v_issue_date date;
  v_due_date date;
  v_subject text;
  v_notes text;
  v_discount bigint;
  v_subtotal bigint := 0;
  v_total bigint := 0;
  v_initial_paid bigint := 0;
  v_existing_status public.invoice_status;
  v_existing_number text;
  v_existing_paid bigint := 0;
  v_number text;
  v_client_snapshot jsonb;
  v_company_snapshot jsonb;
  v_item jsonb;
  v_pos integer := 0;
  v_qty numeric(12, 2);
  v_unit_price bigint;
  v_line_total bigint;
  v_payment_method public.payment_method;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentification requise';
  end if;

  v_invoice_id := nullif(p_payload ->> 'id', '')::uuid;
  v_company_id := (p_payload ->> 'company_id')::uuid;
  v_client_id := (p_payload ->> 'client_id')::uuid;
  v_mode := coalesce(p_payload ->> 'mode', 'draft'); -- 'draft' | 'paid' | 'partial'
  v_issue_date := coalesce((p_payload ->> 'issue_date')::date, current_date);
  v_due_date := coalesce((p_payload ->> 'due_date')::date, v_issue_date + 30);
  v_subject := coalesce(nullif(trim(p_payload ->> 'subject'), ''), 'Prestation de services');
  v_notes := coalesce(p_payload ->> 'notes', '');
  v_discount := greatest(0, coalesce((p_payload ->> 'discount')::bigint, 0));
  v_initial_paid := greatest(0, coalesce((p_payload ->> 'amount_paid')::bigint, 0));
  v_payment_method := coalesce(nullif(p_payload ->> 'payment_method', '')::public.payment_method, 'wave');

  if not (select private.is_company_member(v_company_id)) then
    raise exception 'Accès refusé à cette entreprise';
  end if;

  if not exists (
    select 1 from public.clients c where c.id = v_client_id and c.company_id = v_company_id
  ) then
    raise exception 'Client introuvable pour cette entreprise';
  end if;

  if v_mode not in ('draft', 'paid', 'partial') then
    raise exception 'Mode d''enregistrement invalide';
  end if;

  if jsonb_array_length(coalesce(p_payload -> 'items', '[]'::jsonb)) = 0 then
    raise exception 'La facture doit contenir au moins une ligne';
  end if;

  -- Compute subtotal server-side
  for v_item in select * from jsonb_array_elements(p_payload -> 'items')
  loop
    v_qty := greatest(0, coalesce((v_item ->> 'quantity')::numeric(12, 2), 1));
    v_unit_price := greatest(0, coalesce((v_item ->> 'unit_price')::bigint, 0));
    v_line_total := round(v_qty * v_unit_price)::bigint;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  v_discount := least(v_discount, v_subtotal);
  v_total := v_subtotal - v_discount;

  if v_invoice_id is not null then
    select status, number, amount_paid
      into v_existing_status, v_existing_number, v_existing_paid
      from public.invoices
     where id = v_invoice_id and company_id = v_company_id
     for update;

    if not found then
      raise exception 'Facture introuvable';
    end if;

    if v_existing_status in ('paid', 'cancelled') then
      raise exception 'Une facture déjà payée ou annulée ne peut plus être modifiée';
    end if;
  end if;

  if v_mode in ('paid', 'partial') then
    v_number := coalesce(v_existing_number, private.allocate_invoice_number(v_company_id, extract(year from v_issue_date)::integer));

    select to_jsonb(c) into v_client_snapshot
      from (
        select id, name, company, email, phone, address, city, country, tax_id
        from public.clients where id = v_client_id
      ) c;

    select to_jsonb(co) into v_company_snapshot
      from (
        select id, name, owner_name, email, phone, address, city, country, tax_id, rccm, logo_path, payment_info
        from public.companies where id = v_company_id
      ) co;
  else
    v_number := v_existing_number;
  end if;

  if v_invoice_id is null then
    insert into public.invoices (
      company_id, client_id, number, status, issue_date, due_date,
      subject, notes, discount, subtotal, total, amount_paid,
      client_snapshot, company_snapshot, sent_at, paid_at, created_by
    )
    values (
      v_company_id,
      v_client_id,
      v_number,
      case when v_mode = 'draft' then 'draft'::public.invoice_status else 'sent'::public.invoice_status end,
      v_issue_date,
      v_due_date,
      v_subject,
      v_notes,
      v_discount,
      v_subtotal,
      v_total,
      0,
      v_client_snapshot,
      v_company_snapshot,
      case when v_mode <> 'draft' then now() else null end,
      null,
      v_user_id
    )
    returning id into v_invoice_id;
  else
    update public.invoices
       set client_id = v_client_id,
           number = v_number,
           status = case when v_mode = 'draft' then 'draft'::public.invoice_status else 'sent'::public.invoice_status end,
           issue_date = v_issue_date,
           due_date = v_due_date,
           subject = v_subject,
           notes = v_notes,
           discount = v_discount,
           subtotal = v_subtotal,
           total = v_total,
           client_snapshot = coalesce(v_client_snapshot, client_snapshot),
           company_snapshot = coalesce(v_company_snapshot, company_snapshot),
           sent_at = case when v_mode <> 'draft' then coalesce(sent_at, now()) else sent_at end
     where id = v_invoice_id;

    delete from public.invoice_items where invoice_id = v_invoice_id;
  end if;

  -- Insert line items
  for v_item in select * from jsonb_array_elements(p_payload -> 'items')
  loop
    v_qty := greatest(0, coalesce((v_item ->> 'quantity')::numeric(12, 2), 1));
    v_unit_price := greatest(0, coalesce((v_item ->> 'unit_price')::bigint, 0));
    v_line_total := round(v_qty * v_unit_price)::bigint;

    insert into public.invoice_items (
      invoice_id, company_id, position, description, quantity, unit, unit_price, line_total
    )
    values (
      v_invoice_id,
      v_company_id,
      v_pos,
      coalesce(nullif(trim(v_item ->> 'description'), ''), 'Prestation'),
      v_qty,
      coalesce(v_item ->> 'unit', ''),
      v_unit_price,
      v_line_total
    );
    v_pos := v_pos + 1;
  end loop;

  -- Record payment delta if 'paid' or 'partial' with initial payment
  if v_mode = 'paid' and v_total > v_existing_paid then
    insert into public.payments (
      invoice_id, company_id, amount, paid_on, method, reference, note, created_by
    )
    values (
      v_invoice_id, v_company_id, v_total - v_existing_paid, v_issue_date, v_payment_method, '', 'Règlement complet', v_user_id
    );
  elsif v_mode = 'paid' and v_total = 0 then
    update public.invoices
       set status = 'paid'::public.invoice_status, paid_at = now()
     where id = v_invoice_id;
  elsif v_mode = 'partial' then
    if v_initial_paid >= v_total and v_total > 0 then
      raise exception 'Pour une facture avec reste à payer, le montant déjà payé doit être inférieur au total';
    end if;
    if v_initial_paid > v_existing_paid then
      insert into public.payments (
        invoice_id, company_id, amount, paid_on, method, reference, note, created_by
      )
      values (
        v_invoice_id, v_company_id, v_initial_paid - v_existing_paid, v_issue_date, v_payment_method, '', 'Acompte initial', v_user_id
      );
    end if;
  end if;

  return v_invoice_id;
end;
$$;

revoke all on function public.save_invoice(jsonb) from public, anon;
grant execute on function public.save_invoice(jsonb) to authenticated;

-- 9. View exposing derived effective_status & balance_due (security_invoker = true)
create or replace view public.invoices_view
with (security_invoker = true)
as
select
  i.*,
  greatest(0, i.total - i.amount_paid)::bigint as balance_due,
  case
    when i.status = 'sent'
         and i.due_date < (now() at time zone 'Africa/Dakar')::date
         and i.amount_paid < i.total
      then 'overdue'
    else i.status::text
  end as effective_status
from public.invoices i;

-- 10. Public read-only RPC by secret token for /f/[token]
create or replace function public.get_public_invoice(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_invoice record;
  v_items jsonb;
begin
  select
    id, number, status, issue_date, due_date, subject, notes,
    discount, subtotal, total, amount_paid, currency,
    client_snapshot, company_snapshot,
    greatest(0, total - amount_paid)::bigint as balance_due,
    case
      when status = 'sent'
           and due_date < (now() at time zone 'Africa/Dakar')::date
           and amount_paid < total
        then 'overdue'
      else status::text
    end as effective_status
  into v_invoice
  from public.invoices
  where public_token = p_token
    and status <> 'draft';

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(to_jsonb(it) order by it.position), '[]'::jsonb)
    into v_items
    from (
      select id, position, description, quantity, unit, unit_price, line_total
      from public.invoice_items
      where invoice_id = v_invoice.id
    ) it;

  return jsonb_build_object(
    'invoice', to_jsonb(v_invoice),
    'items', v_items
  );
end;
$$;

grant execute on function public.get_public_invoice(text) to anon, authenticated;

-- 11. Enable RLS on all tables and define strict tenant policies
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.clients enable row level security;
alter table public.products enable row level security;
alter table public.invoice_counters enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;

-- profiles
create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- companies
create policy companies_select_member on public.companies
  for select to authenticated
  using ((select private.is_company_member(id)));

create policy companies_update_member on public.companies
  for update to authenticated
  using ((select private.is_company_member(id)))
  with check ((select private.is_company_member(id)));

-- company_members
create policy company_members_select_own on public.company_members
  for select to authenticated
  using ((select private.is_company_member(company_id)));

-- clients
create policy clients_select_member on public.clients
  for select to authenticated
  using ((select private.is_company_member(company_id)));

create policy clients_insert_member on public.clients
  for insert to authenticated
  with check ((select private.is_company_member(company_id)));

create policy clients_update_member on public.clients
  for update to authenticated
  using ((select private.is_company_member(company_id)))
  with check ((select private.is_company_member(company_id)));

create policy clients_delete_member on public.clients
  for delete to authenticated
  using ((select private.is_company_member(company_id)));

-- products
create policy products_select_member on public.products
  for select to authenticated
  using ((select private.is_company_member(company_id)));

create policy products_insert_member on public.products
  for insert to authenticated
  with check ((select private.is_company_member(company_id)));

create policy products_update_member on public.products
  for update to authenticated
  using ((select private.is_company_member(company_id)))
  with check ((select private.is_company_member(company_id)));

create policy products_delete_member on public.products
  for delete to authenticated
  using ((select private.is_company_member(company_id)));

-- invoice_counters (members can view only; allocation happens inside private function)
create policy invoice_counters_select_member on public.invoice_counters
  for select to authenticated
  using ((select private.is_company_member(company_id)));

-- invoices
create policy invoices_select_member on public.invoices
  for select to authenticated
  using ((select private.is_company_member(company_id)));

create policy invoices_insert_member on public.invoices
  for insert to authenticated
  with check ((select private.is_company_member(company_id)));

create policy invoices_update_member on public.invoices
  for update to authenticated
  using ((select private.is_company_member(company_id)))
  with check ((select private.is_company_member(company_id)));

create policy invoices_delete_member on public.invoices
  for delete to authenticated
  using ((select private.is_company_member(company_id)));

-- invoice_items
create policy invoice_items_select_member on public.invoice_items
  for select to authenticated
  using ((select private.is_company_member(company_id)));

create policy invoice_items_insert_member on public.invoice_items
  for insert to authenticated
  with check ((select private.is_company_member(company_id)));

create policy invoice_items_update_member on public.invoice_items
  for update to authenticated
  using ((select private.is_company_member(company_id)))
  with check ((select private.is_company_member(company_id)));

create policy invoice_items_delete_member on public.invoice_items
  for delete to authenticated
  using ((select private.is_company_member(company_id)));

-- payments
create policy payments_select_member on public.payments
  for select to authenticated
  using ((select private.is_company_member(company_id)));

create policy payments_insert_member on public.payments
  for insert to authenticated
  with check ((select private.is_company_member(company_id)));

create policy payments_delete_member on public.payments
  for delete to authenticated
  using ((select private.is_company_member(company_id)));
