-- Add-on orders
-- ----------------------------------------------------------------------------
-- Lets a customer order again at the same table after checkout. Each add-on is
-- a NEW order (its own kitchen ticket, its own status) linked to the first
-- order of the session via parent_order_id. Nothing about an existing order is
-- ever mutated, so the kitchen never sees a ticket change under it.
--
-- Apply in the Supabase SQL editor. Safe to re-run.
--
-- NOTE: place_addon_order() delegates all pricing/availability validation to
-- the existing place_order(). If your place_order() declares p_items as `json`
-- rather than `jsonb`, change the call below to `p_items::json`.
-- ----------------------------------------------------------------------------

-- 1. Link column -------------------------------------------------------------

alter table public.orders
  add column if not exists parent_order_id uuid
  references public.orders (id) on delete set null;

create index if not exists orders_parent_order_id_idx
  on public.orders (parent_order_id);

comment on column public.orders.parent_order_id is
  'Set when this order is an add-on placed after the customer already ordered at this table. Always points at the ROOT order of the session; add-ons are never chained.';


-- 2. place_addon_order -------------------------------------------------------

create or replace function public.place_addon_order(
  p_token          text,
  p_parent_order_id uuid,
  p_parent_token   text,
  p_remark         text,
  p_items          jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_parent  public.orders%rowtype;
  v_table   uuid;
  v_root    uuid;
  v_result  jsonb;
begin
  -- Ownership: reuse the customer-token check that get_order_status() already
  -- enforces, so this function never has to know how order tokens are stored.
  if public.get_order_status(p_parent_order_id, p_parent_token) is null then
    raise exception 'INVALID_PARENT_ORDER';
  end if;

  select * into v_parent from public.orders where id = p_parent_order_id;
  if not found then
    raise exception 'INVALID_PARENT_ORDER';
  end if;

  -- A settled or closed order cannot take add-ons; the customer must start fresh.
  if v_parent.is_locked or v_parent.status in ('completed', 'rejected', 'cancelled') then
    raise exception 'ORDER_CLOSED';
  end if;

  -- The QR being used must be the table the parent order was placed at.
  select table_id into v_table from public.resolve_table(p_token);
  if v_table is null then
    raise exception 'INVALID_TABLE';
  end if;
  if v_parent.table_id is distinct from v_table then
    raise exception 'TABLE_MISMATCH';
  end if;

  v_root := coalesce(v_parent.parent_order_id, v_parent.id);

  -- Delegate: place_order() re-reads prices, checks availability, computes the
  -- total and issues the new order token. Contact details carry over.
  v_result := public.place_order(
    p_token,
    v_parent.customer_name,
    v_parent.customer_mobile,
    p_remark,
    p_items
  )::jsonb;

  update public.orders
     set parent_order_id = v_root
   where id = (v_result ->> 'order_id')::uuid;

  return v_result || jsonb_build_object(
    'parent_order_number',
    (select order_number from public.orders where id = v_root)
  );
end;
$$;

revoke all on function public.place_addon_order(text, uuid, text, text, jsonb) from public;
grant execute on function public.place_addon_order(text, uuid, text, text, jsonb)
  to anon, authenticated;

comment on function public.place_addon_order(text, uuid, text, text, jsonb) is
  'Place a follow-up order at the same table, linked to an existing open order. Requires the customer token of the parent order.';
