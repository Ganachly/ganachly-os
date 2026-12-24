-- Phase 3 Migration 0006: Starter Product Categories for Ganachly (Eggless Bakery)
-- ZERO fake products, sales, orders, or customers are seeded.

do $$
declare
  v_business_id uuid;
begin
  select id into v_business_id from public.businesses where slug = 'ganachly';
  if v_business_id is null then
    return;
  end if;

  insert into public.product_categories (business_id, name, slug, description, sort_order) values
    (v_business_id, 'Brownies', 'brownies', 'Signature eggless brownies and slab boxes', 1),
    (v_business_id, 'Cookies', 'cookies', 'Fresh baked cookies and gift packs', 2),
    (v_business_id, 'Cheesecakes & Desserts', 'cheesecakes-desserts', 'Apple crumble cheesecake and chilled desserts', 3),
    (v_business_id, 'Cakes & Custom Cakes', 'cakes-custom', 'Celebration cakes and made-to-order designs', 4),
    (v_business_id, 'Muffins', 'muffins', 'Eggless muffins and tea-time bakes', 5),
    (v_business_id, 'Savoury', 'savoury', 'Pizza, garlic bread and savoury snacks', 6),
    (v_business_id, 'Beverages', 'beverages', 'Hot chocolate, cold drinks and cafe beverages', 7),
    (v_business_id, 'Pancakes', 'pancakes', 'Freshly prepared eggless pancakes', 8),
    (v_business_id, 'Seasonal & Gifting', 'seasonal-gifting', 'Gingerbread houses, hampers and festive specials', 9)
  on conflict (business_id, slug) do nothing;
end $$;
