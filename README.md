# Chef Story Café — Ordering App

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL + anon key
   (Supabase → Project Settings → API).
3. `npm run dev`

## Try the customer flow
1. Get a table URL:
   ```sql
   select t.table_number, 'http://localhost:5173/t/' || q.token as url
   from qr_tokens q join restaurant_tables t on t.id = q.table_id
   order by t.table_number;
   ```
2. Open one of those URLs — it resolves the table and shows the menu.

## What's here (foundation step)
- Typed Supabase client + validated env
- Service layer: menu, table, order (server-authoritative `place_order`)
- Contexts: table identity + cart (session-persisted)
- A functional (unstyled) menu page proving the data pipeline

## Next step
Designed customer UI: category navigation, item cards with variant picker,
cart sheet, checkout (name/mobile/remark) → `place_order`, and order tracking.
