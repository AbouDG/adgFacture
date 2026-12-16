-- 0004_advisor_hardening.sql
-- Add covering indexes on created_by FKs and restrict trigger function execute grants

create index if not exists invoices_created_by_idx
  on public.invoices (created_by);

create index if not exists payments_created_by_idx
  on public.payments (created_by);

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_invoice_payments() from public, anon, authenticated;
