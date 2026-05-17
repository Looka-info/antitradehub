-- This script adds the "Accounts & Mails" category and inserts all requested products.
-- Prices are stored in USD (PKR / 278.5) so that your currency changer works properly.

INSERT INTO categories (slug, name, icon) VALUES
('accounts', 'Accounts & Mails', 'solar:user-id-bold-duotone')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (slug, name, tagline, description, price, category_id, format, stock_type)
VALUES
-- Mails and Accounts
('bulk-outlook-mails', 'Bulk Outlook Mails', '10 PKR each', 'High quality Outlook mails in bulk.', 0.04, (SELECT id FROM categories WHERE slug = 'accounts'), '{"Credentials"}', 'unlimited'),
('gmail-mails', 'Gmail Mails', '120 PKR each', 'Aged/Verified Gmail accounts.', 0.43, (SELECT id FROM categories WHERE slug = 'accounts'), '{"Credentials"}', 'unlimited'),
('nitro-promo-3m', 'Discord Nitro Promo (3 Months)', '450 PKR each', '3 Months of Discord Nitro promo link.', 1.62, (SELECT id FROM categories WHERE slug = 'discord'), '{"Promo Link"}', 'unlimited'),
('netflix-1-screen', 'Netflix Per Screen (4K)', '350 PKR', 'One screen access in 4K resolution.', 1.26, (SELECT id FROM categories WHERE slug = 'streaming'), '{"Credentials"}', 'unlimited'),
('netflix-own-account', 'Netflix on Own Account (4K)', '450 PKR', 'Upgrade your personal account to 4K.', 1.62, (SELECT id FROM categories WHERE slug = 'streaming'), '{"Upgrade Service"}', 'unlimited'),
('prime-video-1m', 'Prime Video (1 Month)', '700 PKR', '1 Month Amazon Prime Video.', 2.51, (SELECT id FROM categories WHERE slug = 'streaming'), '{"Credentials"}', 'unlimited'),
('paypal-account', 'PayPal Account', '8$ each', 'Verified PayPal account ready for use.', 8.00, (SELECT id FROM categories WHERE slug = 'accounts'), '{"Credentials"}', 'unlimited'),
('custom-mobile-number', 'Custom Mobile Numbers', 'Custom Order', 'Every type of mobile number available upon request.', 5.00, (SELECT id FROM categories WHERE slug = 'accounts'), '{"Service"}', 'unlimited'),

-- Game Pass Ultimate New ID Plan
('xbox-gp-new-14d', 'Game Pass Ultimate (14 Days) - New ID', 'Rs.1400', '14 days of ultimate access on a new account.', 5.03, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-1m', 'Game Pass Ultimate (1 Month) - New ID', 'Rs.4500', '1 month of ultimate access on a new account.', 16.16, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-2m', 'Game Pass Ultimate (2 Months) - New ID', 'Rs.6000', '2 months of ultimate access on a new account.', 21.54, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-3m', 'Game Pass Ultimate (3 Months) - New ID', 'Rs.10000', '3 months of ultimate access on a new account.', 35.91, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-4-5m', 'Game Pass Ultimate (4.5 Months) - New ID', 'Rs.12500', '4.5 months of ultimate access on a new account.', 44.88, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-5m', 'Game Pass Ultimate (5 Months) - New ID', 'Rs.14000', '5 months of ultimate access on a new account.', 50.27, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),
('xbox-gp-new-7m', 'Game Pass Ultimate (7 Months) - New ID', 'Rs.17500', '7 months of ultimate access on a new account.', 62.84, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Account"}', 'unlimited'),

-- Game Pass Ultimate Renew Plan
('xbox-gp-renew-1m', 'Game Pass Ultimate (1 Month) - Renew', 'Rs.6000', '1 month renewal on your existing account.', 21.54, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Renewal"}', 'unlimited'),
('xbox-gp-renew-3m', 'Game Pass Ultimate (3 Months) - Renew', 'Rs.12000', '3 months renewal on your existing account.', 43.09, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Renewal"}', 'unlimited'),
('xbox-gp-renew-6m', 'Game Pass Ultimate (6 Months) - Renew', 'Rs.19000', '6 months renewal on your existing account.', 68.22, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Renewal"}', 'unlimited'),
('xbox-gp-renew-11m', 'Game Pass Ultimate (11 Months) - Renew', 'Rs.29000', '11 months renewal on your existing account.', 104.13, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Renewal"}', 'unlimited'),

-- Xbox Games May Sale
('re-requiem', 'Resident Evil Requiem', 'Rs.18000', 'Xbox May Sale', 64.63, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('fc26', 'EA Sports FC 26', 'Rs.6000', 'Xbox May Sale', 21.54, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('tekken-8', 'Tekken 8', 'Rs.9000', 'Xbox May Sale', 32.32, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('forza-5', 'Forza Horizon 5', 'Rs.5200', 'Xbox May Sale', 18.67, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('black-myth-wukong', 'Black Myth Wukong', 'Rs.11560', 'Xbox May Sale', 41.51, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('silent-hill-2', 'Silent Hill 2', 'Rs.8400', 'Xbox May Sale', 30.16, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited'),
('hogwarts-legacy', 'Hogwarts Legacy', 'Rs.3800', 'Xbox May Sale', 13.64, (SELECT id FROM categories WHERE slug = 'gaming'), '{"Game Key"}', 'unlimited')
ON CONFLICT (slug) DO NOTHING;
