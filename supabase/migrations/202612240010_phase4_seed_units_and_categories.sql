-- Phase 4 Migration 0010: Idempotent Seed of Inventory Units, Base Conversions & Starter Categories
-- ZERO fake stock balances, batches, movements, or recipes.

do $$
declare
  v_business_id uuid;
  v_g_id uuid;
  v_kg_id uuid;
  v_ml_id uuid;
  v_l_id uuid;
begin
  select id into v_business_id from public.businesses where slug = 'ganachly' limit 1;
  if v_business_id is null then
    raise exception 'Ganachly business record not found. Run Phase 2 seed first.';
  end if;

  -- 1. Standard bakery measurement units
  insert into public.inventory_units (business_id, code, name, unit_type, is_base) values
    (v_business_id, 'g', 'Gram', 'weight', true),
    (v_business_id, 'kg', 'Kilogram', 'weight', false),
    (v_business_id, 'ml', 'Millilitre', 'volume', true),
    (v_business_id, 'l', 'Litre', 'volume', false),
    (v_business_id, 'pcs', 'Pieces', 'count', true),
    (v_business_id, 'box', 'Box', 'pack', false),
    (v_business_id, 'pack', 'Pack', 'pack', false)
  on conflict (business_id, code) do nothing;

  select id into v_g_id from public.inventory_units where business_id = v_business_id and code = 'g';
  select id into v_kg_id from public.inventory_units where business_id = v_business_id and code = 'kg';
  select id into v_ml_id from public.inventory_units where business_id = v_business_id and code = 'ml';
  select id into v_l_id from public.inventory_units where business_id = v_business_id and code = 'l';

  -- 2. Global metric conversions (kg -> g = 1000, l -> ml = 1000)
  insert into public.unit_conversions (business_id, inventory_item_id, from_unit_id, to_unit_id, factor)
  select v_business_id, null, v_kg_id, v_g_id, 1000.000000
  where not exists (
    select 1 from public.unit_conversions
    where business_id = v_business_id
      and inventory_item_id is null
      and from_unit_id = v_kg_id
      and to_unit_id = v_g_id
  );

  insert into public.unit_conversions (business_id, inventory_item_id, from_unit_id, to_unit_id, factor)
  select v_business_id, null, v_l_id, v_ml_id, 1000.000000
  where not exists (
    select 1 from public.unit_conversions
    where business_id = v_business_id
      and inventory_item_id is null
      and from_unit_id = v_l_id
      and to_unit_id = v_ml_id
  );

  -- 3. Starter bakery inventory categories
  insert into public.inventory_categories (business_id, name, slug, description, sort_order) values
    (v_business_id, 'Raw Materials', 'raw-materials', 'Core baking raw materials and base ingredients', 10),
    (v_business_id, 'Dairy Products', 'dairy-products', 'Butter, cream, milk, cream cheese and mozzarella', 20),
    (v_business_id, 'Chocolate & Cocoa', 'chocolate-cocoa', 'Couverture, compounds, cocoa powder and chips', 30),
    (v_business_id, 'Flour & Dry Ingredients', 'flour-dry', 'Flours, sugars, leaveners, nuts and spices', 40),
    (v_business_id, 'Fruits & Fillings', 'fruits-fillings', 'Apples, berries, purees, compotes and spreads', 50),
    (v_business_id, 'Packaging', 'packaging', 'Cake boxes, brownie boxes, bags, ribbons and labels', 60),
    (v_business_id, 'Consumables', 'consumables', 'Parchment paper, gloves, piping bags and cleaning supplies', 70),
    (v_business_id, 'Semi-Finished Goods', 'semi-finished', 'Prepared ganache, crumbles, sauces and dough bases', 80),
    (v_business_id, 'Finished Goods', 'finished-goods', 'Ready-to-sell baked goods tracked from production', 90)
  on conflict (business_id, slug) do nothing;
end $$;
