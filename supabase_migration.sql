-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES

-- Profiles (custom Discord-auth users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discord_id TEXT UNIQUE,
  username TEXT,
  email TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT DEFAULT '#B9FF66',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL,
  original_price NUMERIC(10, 2),
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  format TEXT[] DEFAULT '{}',
  file_size TEXT,
  features TEXT[] DEFAULT '{}',
  trending BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  thumbnail_url TEXT,
  rating FLOAT DEFAULT 0,
  sales_count INT DEFAULT 0,
  stock_type TEXT DEFAULT 'unlimited' CHECK (stock_type IN ('unlimited', 'limited')),
  stock_quantity INT DEFAULT -1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- License Tiers
CREATE TABLE IF NOT EXISTS license_tiers (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL, -- 'personal', 'commercial', 'extended'
  price_multiplier FLOAT DEFAULT 1.0,
  description TEXT
);

-- Product-specific License Overrides
CREATE TABLE IF NOT EXISTS product_licenses (
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  license_id INT REFERENCES license_tiers(id) ON DELETE CASCADE,
  custom_price NUMERIC(10, 2),
  PRIMARY KEY (product_id, license_id)
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT,
  customer_email TEXT NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'delivered', 'shipped', 'refunded', 'cancelled')),
  payment_intent_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  license_tier TEXT NOT NULL,
  quantity INT DEFAULT 1,
  price_paid NUMERIC(10, 2) NOT NULL,
  download_url TEXT, -- Securely generated
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Discord OAuth Tokens
CREATE TABLE IF NOT EXISTS tokens (
  user_id TEXT PRIMARY KEY,
  access_token TEXT,
  refresh_token TEXT,
  username TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Server Boost Tokens
CREATE TABLE IF NOT EXISTS server_boost_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token TEXT UNIQUE NOT NULL,
  guild_id TEXT,
  user_id TEXT,
  boosts_remaining INT DEFAULT 2,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'used', 'expired', 'locked')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bot Marketplace Tables
CREATE TABLE IF NOT EXISTS inventory (
  id SERIAL PRIMARY KEY,
  guild_id TEXT NOT NULL,
  seller_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INT DEFAULT 0,
  price TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guild_id, seller_id, item_name)
);

CREATE TABLE IF NOT EXISTS stock_subscriptions (
  id SERIAL PRIMARY KEY,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  UNIQUE(guild_id, user_id, item_name)
);

CREATE TABLE IF NOT EXISTS giveaways (
  message_id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  prize TEXT NOT NULL,
  winner_count INT DEFAULT 1,
  host_id TEXT NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  ended BOOLEAN DEFAULT FALSE,
  winners TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS giveaway_entries (
  message_id TEXT REFERENCES giveaways(message_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  PRIMARY KEY (message_id, user_id)
);

CREATE TABLE IF NOT EXISTS vouchers (
  user_id TEXT PRIMARY KEY,
  vouch_count INT DEFAULT 0,
  last_vouch TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vouches (
  id SERIAL PRIMARY KEY,
  voucher_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  message_id TEXT,
  guild_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS badges (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  badge_type TEXT NOT NULL,
  awarded_by TEXT,
  awarded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS escrows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guild_id TEXT NOT NULL,
  initiator_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  middleman_id TEXT,
  deal_details TEXT,
  channel_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'disputed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  seller_id TEXT NOT NULL,
  buyer_id TEXT NOT NULL,
  items TEXT,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guild_configs (
  guild_id TEXT PRIMARY KEY,
  prefix TEXT DEFAULT '!',
  staff_role_id TEXT,
  log_channel_id TEXT,
  welcome_channel_id TEXT,
  vouch_channel_id TEXT,
  automod_enabled BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS warnings (
  id SERIAL PRIMARY KEY,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  moderator_id TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scam_reports (
  id SERIAL PRIMARY KEY,
  guild_id TEXT,
  reporter_id TEXT NOT NULL,
  suspect_id TEXT,
  reason TEXT,
  evidence TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'open', 'reviewing', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject TEXT NOT NULL,
  order_id TEXT,
  issue TEXT NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'pending', 'closed')),
  customer_email TEXT,
  discord_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Existing database compatibility
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT uuid_generate_v4();
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS discord_id TEXT UNIQUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT;

ALTER TABLE orders ALTER COLUMN user_id TYPE TEXT USING user_id::TEXT;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('pending', 'paid', 'failed', 'delivered', 'shipped', 'refunded', 'cancelled'));

ALTER TABLE order_items ADD COLUMN IF NOT EXISTS quantity INT DEFAULT 1;

ALTER TABLE scam_reports ADD COLUMN IF NOT EXISTS suspect_id TEXT;
ALTER TABLE scam_reports ADD COLUMN IF NOT EXISTS guild_id TEXT;
ALTER TABLE scam_reports ALTER COLUMN guild_id DROP NOT NULL;
ALTER TABLE scam_reports ADD COLUMN IF NOT EXISTS reason TEXT;
ALTER TABLE scam_reports DROP CONSTRAINT IF EXISTS scam_reports_status_check;
ALTER TABLE scam_reports ADD CONSTRAINT scam_reports_status_check CHECK (status IN ('pending', 'open', 'reviewing', 'resolved', 'dismissed'));

CREATE UNIQUE INDEX IF NOT EXISTS orders_payment_intent_id_key
  ON orders(payment_intent_id)
  WHERE payment_intent_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_discord_id_key
  ON profiles(discord_id)
  WHERE discord_id IS NOT NULL;

-- 3. FUNCTIONS & TRIGGERS

-- Updated At Trigger
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_profiles_updated_at ON profiles;
CREATE TRIGGER trigger_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
DROP TRIGGER IF EXISTS trigger_products_updated_at ON products;
CREATE TRIGGER trigger_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
DROP TRIGGER IF EXISTS trigger_server_boost_tokens_updated_at ON server_boost_tokens;
CREATE TRIGGER trigger_server_boost_tokens_updated_at BEFORE UPDATE ON server_boost_tokens FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
DROP TRIGGER IF EXISTS trigger_support_tickets_updated_at ON support_tickets;
CREATE TRIGGER trigger_support_tickets_updated_at BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Stock Decrement Function (Safe Transaction)
CREATE OR REPLACE FUNCTION decrement_product_stock(prod_id UUID, quantity INT)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET 
    stock_quantity = stock_quantity - quantity,
    sales_count = sales_count + quantity
  WHERE id = prod_id AND stock_type = 'limited' AND stock_quantity >= quantity;
  
  IF NOT FOUND THEN
    -- If stock_type is unlimited, we only increment sales_count
    UPDATE products
    SET sales_count = sales_count + quantity
    WHERE id = prod_id AND stock_type = 'unlimited';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- 4. RLS POLICIES

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE license_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE server_boost_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaways ENABLE ROW LEVEL SECURITY;
ALTER TABLE giveaway_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouches ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrows ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE guild_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE scam_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- Categories & Products & License Tiers: Public Read
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Public Read Categories" ON categories;
    CREATE POLICY "Public Read Categories" ON categories FOR SELECT USING (is_active = TRUE);
    
    DROP POLICY IF EXISTS "Public Read Products" ON products;
    CREATE POLICY "Public Read Products" ON products FOR SELECT USING (TRUE);
    
    DROP POLICY IF EXISTS "Public Read License Tiers" ON license_tiers;
    CREATE POLICY "Public Read License Tiers" ON license_tiers FOR SELECT USING (TRUE);
    
    DROP POLICY IF EXISTS "Public Read Product Licenses" ON product_licenses;
    CREATE POLICY "Public Read Product Licenses" ON product_licenses FOR SELECT USING (TRUE);
    
    DROP POLICY IF EXISTS "Users can view own orders" ON orders;
    CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid()::TEXT = user_id);
    
    DROP POLICY IF EXISTS "Users can view own order items" ON order_items;
    CREATE POLICY "Users can view own order items" ON order_items FOR SELECT USING (
      EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()::TEXT)
    );
END $$;

-- 5. INITIAL DATA SEED (Categories & Tiers)
INSERT INTO license_tiers (name, price_multiplier, description) VALUES
('personal', 1.0, 'Standard personal use'),
('commercial', 2.5, 'Use for client work'),
('extended', 5.0, 'Resale and high-volume use')
ON CONFLICT (name) DO NOTHING;

INSERT INTO categories (slug, name, icon) VALUES
('streaming', 'Streaming', 'solar:video-library-bold-duotone'),
('ai-tools', 'AI Tools', 'solar:magic-stick-3-bold-duotone'),
('design', 'Design', 'solar:palet-bold-duotone'),
('vpn', 'VPN', 'solar:shield-check-bold-duotone'),
('gaming', 'Gaming', 'solar:gamepad-bold-duotone'),
('discord', 'Discord', 'solar:chat-round-dots-bold-duotone'),
('writing', 'Writing', 'solar:pen-bold-duotone')
ON CONFLICT (slug) DO NOTHING;

-- SEED PRODUCTS
INSERT INTO products (slug, name, tagline, description, price, original_price, category_id, format, file_size, features, trending, featured, thumbnail_url, rating, sales_count, stock_type, stock_quantity)
VALUES
('netflix-premium', 'Netflix Premium', '4K Ultra HD + HDR', 'Enjoy unlimited movies and TV shows on your phone, tablet, laptop, and TV.', 14.99, 19.99, (SELECT id FROM categories WHERE slug = 'streaming'), '{"Account"}', 'N/A', '{"4K Ultra HD", "4 Screens", "Download available"}', true, true, 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80', 4.9, 0, 'unlimited', -1),
('canva-pro', 'Canva Pro', 'Design anything, anywhere.', 'Unlock all premium templates, images, and tools to create professional designs with ease.', 9.99, 12.99, (SELECT id FROM categories WHERE slug = 'design'), '{"Invite Link"}', 'N/A', '{"Premium Templates", "Brand Kit", "Background Remover"}', true, true, 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&q=80', 4.8, 0, 'unlimited', -1),
('midjourney-pro', 'Midjourney Pro', 'AI Image Generation', 'Create stunning AI art with the most advanced text-to-image model available.', 29.99, 39.99, (SELECT id FROM categories WHERE slug = 'ai-tools'), '{"Account Access"}', 'N/A', '{"Fast Generation", "Commercial License", "Private Mode"}', true, false, 'https://images.unsplash.com/photo-1675271591211-126ad94e495d?w=800&q=80', 5.0, 0, 'limited', 50),
('discord-nitro', 'Discord Nitro', 'Power up your Discord', 'Get premium features like custom emojis, bigger uploads, and HD video.', 9.99, null, (SELECT id FROM categories WHERE slug = 'discord'), '{"Gift Link"}', 'N/A', '{"Custom Emojis", "2 Boosts", "HD Video"}', false, true, 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800&q=80', 4.7, 0, 'unlimited', -1)
ON CONFLICT (slug) DO NOTHING;

-- 6. TESTIMONIALS
CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  avatar_url TEXT NOT NULL,
  quote TEXT NOT NULL,
  rating FLOAT DEFAULT 5.0,
  product_name TEXT NOT NULL,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Public Read Testimonials" ON testimonials;
    CREATE POLICY "Public Read Testimonials" ON testimonials FOR SELECT USING (TRUE);
END $$;

INSERT INTO testimonials (name, handle, avatar_url, quote, rating, product_name, featured) VALUES
('Alex Rivera', '@arivera_design', 'https://i.pravatar.cc/150?u=a042581f4e29026024d', 'Grabbed the Canva Pro sub. Instant delivery, no BS. Saved me $50 this year alone.', 5.0, 'Canva Pro', true),
('Sarah Chen', '@schen_codes', 'https://i.pravatar.cc/150?u=a042581f4e29026704d', 'Finally a marketplace that actually respects creators. The Midjourney Pro account works flawlessly.', 5.0, 'Midjourney Pro', true),
('Marcus Johnson', '@marcusj_gaming', 'https://i.pravatar.cc/150?u=a04258114e29026702d', 'Discord Nitro stacked in 2 seconds. The checkout flow is absolutely brutal. Love it.', 4.9, 'Discord Nitro', true),
('Emma Watson', '@emmaxo', 'https://i.pravatar.cc/150?u=a04258114e29026703d', 'Been burned by other sites. Anti Tradehub is legit. Got Netflix Premium running immediately.', 5.0, 'Netflix Premium', false),
('David Kim', '@dkim_fx', 'https://i.pravatar.cc/150?u=a04258114e29026704d', 'The UX is insane. Fast, chaotic, but completely functional. Buying here is an experience.', 4.8, 'Platform Review', true)
ON CONFLICT DO NOTHING;
