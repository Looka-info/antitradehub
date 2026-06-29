-- Reset fake/demo revenue data for a store with no real sales yet.
-- Safe intent: keep catalog/products/categories/users, remove order/revenue history,
-- clear marketplace sales logs, and reset product sales counters to zero.

BEGIN;

-- Website checkout revenue.
TRUNCATE TABLE order_items RESTART IDENTITY CASCADE;
TRUNCATE TABLE orders RESTART IDENTITY CASCADE;

-- Discord marketplace sales/reputation counters that can make the project look active.
TRUNCATE TABLE sales RESTART IDENTITY CASCADE;
TRUNCATE TABLE vouchers RESTART IDENTITY CASCADE;
TRUNCATE TABLE vouches RESTART IDENTITY CASCADE;

-- Product catalog stays intact, but no product should claim previous sales.
UPDATE products
SET sales_count = 0;

COMMIT;
