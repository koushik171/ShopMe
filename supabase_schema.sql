-- ============================================
-- SHOPKART E-COMMERCE DATABASE SCHEMA
-- With Complete Inventory Management
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PRODUCTS TABLE WITH INVENTORY
-- ============================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  category TEXT,
  brand TEXT,
  images TEXT[], -- Array of image URLs
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- ============================================
-- 2. PRODUCT VARIANTS (Colors, Storage, etc)
-- ============================================
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  variant_name TEXT NOT NULL, -- e.g., "Natural Titanium 256GB"
  color TEXT,
  storage TEXT,
  size TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  discount_percentage INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 3. INVENTORY TABLE (Stock Management)
-- ============================================
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE UNIQUE,
  total_stock INTEGER NOT NULL DEFAULT 0,
  reserved_stock INTEGER NOT NULL DEFAULT 0, -- In carts
  sold_stock INTEGER NOT NULL DEFAULT 0,
  available_stock INTEGER GENERATED ALWAYS AS (total_stock - reserved_stock - sold_stock) STORED,
  low_stock_threshold INTEGER DEFAULT 10,
  last_restocked_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 4. USERS TABLE (Extends Supabase Auth)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  address TEXT,
  role TEXT DEFAULT 'customer', -- customer, admin
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 5. SHOPPING CART
-- ============================================
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  reserved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, variant_id)
);

-- ============================================
-- 6. ORDERS TABLE
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number TEXT UNIQUE NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, confirmed, shipped, delivered, cancelled
  shipping_address TEXT NOT NULL,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 7. ORDER ITEMS
-- ============================================
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id),
  product_name TEXT NOT NULL,
  variant_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 8. INVENTORY TRANSACTIONS LOG
-- ============================================
CREATE TABLE inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id UUID REFERENCES product_variants(id),
  transaction_type TEXT NOT NULL, -- restock, reserve, release, sale, return
  quantity INTEGER NOT NULL,
  previous_stock INTEGER,
  new_stock INTEGER,
  reference_id UUID, -- cart_id or order_id
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- ============================================
-- FUNCTIONS FOR INVENTORY MANAGEMENT
-- ============================================

-- Function: Reserve Stock (Add to Cart)
CREATE OR REPLACE FUNCTION reserve_stock(
  p_variant_id UUID,
  p_quantity INTEGER,
  p_user_id UUID
) RETURNS JSON AS $$
DECLARE
  v_available INTEGER;
  v_cart_id UUID;
BEGIN
  -- Check available stock
  SELECT available_stock INTO v_available
  FROM inventory
  WHERE variant_id = p_variant_id;
  
  IF v_available < p_quantity THEN
    RETURN json_build_object('success', false, 'message', 'Insufficient stock');
  END IF;
  
  -- Reserve stock
  UPDATE inventory
  SET reserved_stock = reserved_stock + p_quantity,
      updated_at = NOW()
  WHERE variant_id = p_variant_id;
  
  -- Add to cart
  INSERT INTO cart_items (user_id, variant_id, quantity)
  VALUES (p_user_id, p_variant_id, p_quantity)
  ON CONFLICT (user_id, variant_id)
  DO UPDATE SET quantity = cart_items.quantity + p_quantity,
                reserved_at = NOW(),
                expires_at = NOW() + INTERVAL '30 minutes'
  RETURNING id INTO v_cart_id;
  
  -- Log transaction
  INSERT INTO inventory_transactions (variant_id, transaction_type, quantity, reference_id, created_by)
  VALUES (p_variant_id, 'reserve', p_quantity, v_cart_id, p_user_id);
  
  RETURN json_build_object('success', true, 'cart_id', v_cart_id);
END;
$$ LANGUAGE plpgsql;

-- Function: Release Stock (Remove from Cart)
CREATE OR REPLACE FUNCTION release_stock(
  p_cart_item_id UUID
) RETURNS JSON AS $$
DECLARE
  v_variant_id UUID;
  v_quantity INTEGER;
BEGIN
  -- Get cart item details
  SELECT variant_id, quantity INTO v_variant_id, v_quantity
  FROM cart_items
  WHERE id = p_cart_item_id;
  
  -- Release reserved stock
  UPDATE inventory
  SET reserved_stock = reserved_stock - v_quantity,
      updated_at = NOW()
  WHERE variant_id = v_variant_id;
  
  -- Remove from cart
  DELETE FROM cart_items WHERE id = p_cart_item_id;
  
  -- Log transaction
  INSERT INTO inventory_transactions (variant_id, transaction_type, quantity, reference_id)
  VALUES (v_variant_id, 'release', v_quantity, p_cart_item_id);
  
  RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql;

-- Function: Complete Purchase (Convert Reserved to Sold)
CREATE OR REPLACE FUNCTION complete_purchase(
  p_user_id UUID,
  p_order_id UUID
) RETURNS JSON AS $$
DECLARE
  v_cart_item RECORD;
BEGIN
  -- Process each cart item
  FOR v_cart_item IN 
    SELECT * FROM cart_items WHERE user_id = p_user_id
  LOOP
    -- Move from reserved to sold
    UPDATE inventory
    SET reserved_stock = reserved_stock - v_cart_item.quantity,
        sold_stock = sold_stock + v_cart_item.quantity,
        updated_at = NOW()
    WHERE variant_id = v_cart_item.variant_id;
    
    -- Log transaction
    INSERT INTO inventory_transactions (variant_id, transaction_type, quantity, reference_id, created_by)
    VALUES (v_cart_item.variant_id, 'sale', v_cart_item.quantity, p_order_id, p_user_id);
  END LOOP;
  
  -- Clear cart
  DELETE FROM cart_items WHERE user_id = p_user_id;
  
  RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql;

-- Function: Auto-Release Expired Reservations
CREATE OR REPLACE FUNCTION release_expired_reservations() RETURNS void AS $$
DECLARE
  v_expired RECORD;
BEGIN
  FOR v_expired IN 
    SELECT id, variant_id, quantity FROM cart_items WHERE expires_at < NOW()
  LOOP
    -- Release stock
    UPDATE inventory
    SET reserved_stock = reserved_stock - v_expired.quantity
    WHERE variant_id = v_expired.variant_id;
    
    -- Log transaction
    INSERT INTO inventory_transactions (variant_id, transaction_type, quantity, reference_id, notes)
    VALUES (v_expired.variant_id, 'release', v_expired.quantity, v_expired.id, 'Auto-expired');
    
    -- Delete cart item
    DELETE FROM cart_items WHERE id = v_expired.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger: Auto-update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Products: Public read, admin write
CREATE POLICY "Products are viewable by everyone" ON products FOR SELECT USING (true);
CREATE POLICY "Only admins can insert products" ON products FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Only admins can update products" ON products FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Variants: Public read, admin write
CREATE POLICY "Variants are viewable by everyone" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Only admins can manage variants" ON product_variants FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Inventory: Public read available stock, admin full access
CREATE POLICY "Anyone can view available stock" ON inventory FOR SELECT USING (true);
CREATE POLICY "Only admins can manage inventory" ON inventory FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Profiles: Users can view/update own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Cart: Users can only access own cart
CREATE POLICY "Users can view own cart" ON cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own cart" ON cart_items FOR ALL USING (auth.uid() = user_id);

-- Orders: Users can view own orders
CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- SAMPLE DATA WITH INVENTORY
-- ============================================

-- Insert Products
INSERT INTO products (id, name, description, base_price, category, brand, images) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'iPhone 15 Pro Max', 'Forged in titanium with A17 Pro chip', 134900, 'Smartphones', 'Apple', 
  ARRAY[
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800'
  ]),
('550e8400-e29b-41d4-a716-446655440002', 'Samsung Galaxy S24 Ultra', 'AI-powered flagship with S Pen', 109999, 'Smartphones', 'Samsung',
  ARRAY[
    'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800',
    'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800'
  ]);

-- Insert Variants
INSERT INTO product_variants (product_id, sku, variant_name, color, storage, price, original_price, discount_percentage) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'IPH15PM-NT-256', 'Natural Titanium 256GB', 'Natural Titanium', '256GB', 134900, 159900, 16),
('550e8400-e29b-41d4-a716-446655440001', 'IPH15PM-BT-512', 'Blue Titanium 512GB', 'Blue Titanium', '512GB', 154900, 179900, 14),
('550e8400-e29b-41d4-a716-446655440002', 'S24U-BLK-256', 'Titanium Black 256GB', 'Titanium Black', '256GB', 109999, 129999, 15);

-- Insert Inventory
INSERT INTO inventory (variant_id, total_stock, reserved_stock, sold_stock, low_stock_threshold) VALUES
((SELECT id FROM product_variants WHERE sku = 'IPH15PM-NT-256'), 100, 0, 0, 10),
((SELECT id FROM product_variants WHERE sku = 'IPH15PM-BT-512'), 75, 0, 0, 10),
((SELECT id FROM product_variants WHERE sku = 'S24U-BLK-256'), 150, 0, 0, 15);

-- ============================================
-- SCHEDULED JOB (Run every 5 minutes)
-- ============================================
-- Note: Set this up in Supabase Dashboard > Database > Cron Jobs
-- SELECT cron.schedule('release-expired-carts', '*/5 * * * *', 'SELECT release_expired_reservations();');


-- ============================================
-- UNIQUE FEATURES SCHEMA
-- ============================================

-- ============================================
-- FEATURE 1: AI RECOMMENDATIONS
-- ============================================
CREATE TABLE user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL, -- view, cart_add, purchase, click
  duration_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE product_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  score DECIMAL(5,2) DEFAULT 0,
  reason TEXT, -- 'frequently_bought_together', 'similar_category', 'trending'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ============================================
-- FEATURE 2: PRICE DROP ALERTS
-- ============================================
CREATE TABLE price_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  target_price DECIMAL(10,2),
  current_price DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  notified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, variant_id)
);

CREATE TABLE price_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
  price DECIMAL(10,2) NOT NULL,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FEATURE 3: CART ABANDONMENT RECOVERY
-- ============================================
CREATE TABLE abandoned_carts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cart_value DECIMAL(10,2) NOT NULL,
  items_count INTEGER NOT NULL,
  recovery_email_sent BOOLEAN DEFAULT false,
  recovery_code TEXT UNIQUE,
  discount_percentage INTEGER DEFAULT 5,
  recovered BOOLEAN DEFAULT false,
  abandoned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  recovered_at TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- FEATURE 4: BLOCKCHAIN ORDER VERIFICATION
-- ============================================
CREATE TABLE blockchain_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
  blockchain_hash TEXT UNIQUE NOT NULL,
  blockchain_network TEXT DEFAULT 'polygon-testnet',
  transaction_url TEXT,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FEATURE 5: ADMIN ANALYTICS DASHBOARD
-- ============================================
CREATE TABLE sales_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  total_items_sold INTEGER DEFAULT 0,
  avg_order_value DECIMAL(10,2) DEFAULT 0,
  new_customers INTEGER DEFAULT 0,
  cart_abandonment_rate DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FUNCTIONS FOR UNIQUE FEATURES
-- ============================================

-- Function: Track User Activity (AI Recommendations)
CREATE OR REPLACE FUNCTION track_user_activity(
  p_user_id UUID,
  p_product_id UUID,
  p_activity_type TEXT,
  p_duration INTEGER DEFAULT 0
) RETURNS void AS $$
BEGIN
  INSERT INTO user_activity (user_id, product_id, activity_type, duration_seconds)
  VALUES (p_user_id, p_product_id, p_activity_type, p_duration);
END;
$$ LANGUAGE plpgsql;

-- Function: Generate Recommendations
CREATE OR REPLACE FUNCTION generate_recommendations(p_user_id UUID) RETURNS void AS $$
DECLARE
  v_product RECORD;
  v_score DECIMAL;
BEGIN
  -- Clear old recommendations
  DELETE FROM product_recommendations WHERE user_id = p_user_id;
  
  -- Recommend based on frequently bought together
  FOR v_product IN
    SELECT p.id, COUNT(*) as frequency
    FROM user_activity ua
    JOIN products p ON ua.product_id = p.id
    WHERE ua.user_id = p_user_id AND ua.activity_type IN ('cart_add', 'purchase')
    GROUP BY p.id
    ORDER BY frequency DESC
    LIMIT 10
  LOOP
    v_score := v_product.frequency * 10;
    INSERT INTO product_recommendations (user_id, product_id, score, reason)
    VALUES (p_user_id, v_product.id, v_score, 'frequently_bought_together')
    ON CONFLICT (user_id, product_id) DO NOTHING;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function: Check Price Drops
CREATE OR REPLACE FUNCTION check_price_drops() RETURNS void AS $$
DECLARE
  v_alert RECORD;
BEGIN
  FOR v_alert IN
    SELECT pa.*, pv.price as new_price
    FROM price_alerts pa
    JOIN product_variants pv ON pa.variant_id = pv.id
    WHERE pa.is_active = true 
      AND pv.price < pa.current_price
      AND pa.notified_at IS NULL
  LOOP
    -- Mark as notified
    UPDATE price_alerts
    SET notified_at = NOW(), is_active = false
    WHERE id = v_alert.id;
    
    -- Log price history
    INSERT INTO price_history (variant_id, price)
    VALUES (v_alert.variant_id, v_alert.new_price);
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function: Create Abandoned Cart
CREATE OR REPLACE FUNCTION create_abandoned_cart(p_user_id UUID) RETURNS TEXT AS $$
DECLARE
  v_cart_value DECIMAL;
  v_items_count INTEGER;
  v_recovery_code TEXT;
BEGIN
  -- Calculate cart value
  SELECT SUM(ci.quantity * pv.price), SUM(ci.quantity)
  INTO v_cart_value, v_items_count
  FROM cart_items ci
  JOIN product_variants pv ON ci.variant_id = pv.id
  WHERE ci.user_id = p_user_id;
  
  -- Generate recovery code
  v_recovery_code := 'RECOVER-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));
  
  -- Insert abandoned cart
  INSERT INTO abandoned_carts (user_id, cart_value, items_count, recovery_code)
  VALUES (p_user_id, v_cart_value, v_items_count, v_recovery_code);
  
  RETURN v_recovery_code;
END;
$$ LANGUAGE plpgsql;

-- Function: Generate Blockchain Hash
CREATE OR REPLACE FUNCTION generate_blockchain_hash(p_order_id UUID) RETURNS TEXT AS $$
DECLARE
  v_hash TEXT;
  v_order RECORD;
BEGIN
  -- Get order details
  SELECT * INTO v_order FROM orders WHERE id = p_order_id;
  
  -- Generate hash (SHA256 simulation)
  v_hash := '0x' || UPPER(MD5(v_order.order_number || v_order.total_amount::TEXT || NOW()::TEXT));
  
  -- Store blockchain record
  INSERT INTO blockchain_orders (order_id, blockchain_hash, transaction_url)
  VALUES (
    p_order_id, 
    v_hash,
    'https://mumbai.polygonscan.com/tx/' || v_hash
  );
  
  RETURN v_hash;
END;
$$ LANGUAGE plpgsql;

-- Function: Update Daily Analytics
CREATE OR REPLACE FUNCTION update_daily_analytics() RETURNS void AS $$
DECLARE
  v_today DATE := CURRENT_DATE;
  v_total_orders INTEGER;
  v_total_revenue DECIMAL;
  v_total_items INTEGER;
  v_new_customers INTEGER;
  v_abandoned_carts INTEGER;
  v_total_carts INTEGER;
BEGIN
  -- Calculate metrics
  SELECT COUNT(*), COALESCE(SUM(total_amount), 0)
  INTO v_total_orders, v_total_revenue
  FROM orders
  WHERE DATE(created_at) = v_today;
  
  SELECT COALESCE(SUM(quantity), 0)
  INTO v_total_items
  FROM order_items oi
  JOIN orders o ON oi.order_id = o.id
  WHERE DATE(o.created_at) = v_today;
  
  SELECT COUNT(*)
  INTO v_new_customers
  FROM profiles
  WHERE DATE(created_at) = v_today;
  
  SELECT COUNT(*) INTO v_abandoned_carts FROM abandoned_carts WHERE DATE(abandoned_at) = v_today;
  SELECT COUNT(*) INTO v_total_carts FROM cart_items WHERE DATE(created_at) = v_today;
  
  -- Insert or update analytics
  INSERT INTO sales_analytics (
    date, total_orders, total_revenue, total_items_sold, 
    avg_order_value, new_customers, cart_abandonment_rate
  ) VALUES (
    v_today, v_total_orders, v_total_revenue, v_total_items,
    CASE WHEN v_total_orders > 0 THEN v_total_revenue / v_total_orders ELSE 0 END,
    v_new_customers,
    CASE WHEN v_total_carts > 0 THEN (v_abandoned_carts::DECIMAL / v_total_carts * 100) ELSE 0 END
  )
  ON CONFLICT (date) DO UPDATE SET
    total_orders = EXCLUDED.total_orders,
    total_revenue = EXCLUDED.total_revenue,
    total_items_sold = EXCLUDED.total_items_sold,
    avg_order_value = EXCLUDED.avg_order_value,
    new_customers = EXCLUDED.new_customers,
    cart_abandonment_rate = EXCLUDED.cart_abandonment_rate;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- RLS POLICIES FOR NEW TABLES
-- ============================================

ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE abandoned_carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activity" ON user_activity FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own activity" ON user_activity FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own recommendations" ON product_recommendations FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own price alerts" ON price_alerts FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view price history" ON price_history FOR SELECT USING (true);

CREATE POLICY "Users can view own abandoned carts" ON abandoned_carts FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view blockchain orders" ON blockchain_orders FOR SELECT USING (true);

CREATE POLICY "Only admins can view analytics" ON sales_analytics FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- ============================================
-- SCHEDULED JOBS FOR UNIQUE FEATURES
-- ============================================
-- Run in Supabase Dashboard > Database > Cron Jobs:
-- SELECT cron.schedule('check-price-drops', '0 */6 * * *', 'SELECT check_price_drops();');
-- SELECT cron.schedule('update-analytics', '0 0 * * *', 'SELECT update_daily_analytics();');
