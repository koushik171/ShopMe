# Supabase Setup Guide

## Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up/Login with GitHub
4. Click "New Project"
5. Choose organization and enter:
   - Name: `ecommerce-shopkart`
   - Database Password: `your-secure-password`
   - Region: Choose closest to you

## Step 2: Get Project Credentials
1. Go to Project Settings > API
2. Copy:
   - Project URL
   - anon/public key

## Step 3: Update Configuration
Replace in `src/lib/supabase.js`:
```javascript
const supabaseUrl = 'YOUR_PROJECT_URL_HERE'
const supabaseKey = 'YOUR_ANON_KEY_HERE'
```

## Step 4: Create Database Tables
Go to SQL Editor in Supabase and run:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (id)
);

-- Create products table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  image TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  total_amount INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  shipping_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders ON DELETE CASCADE,
  product_id INTEGER REFERENCES products ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL
);

-- Insert sample products
INSERT INTO products (name, price, image, description) VALUES
('Laptop', 75000, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop', 'High-performance laptop'),
('Phone', 45000, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop', 'Latest smartphone'),
('Headphones', 15000, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop', 'Wireless headphones'),
('Watch', 25000, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=200&fit=crop', 'Smart watch'),
('Camera', 85000, 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=200&fit=crop', 'Digital camera'),
('Tablet', 35000, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&h=200&fit=crop', 'Tablet device');

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Products are viewable by everyone" ON products FOR SELECT USING (true);
```

## Step 5: Update App.js
Replace the import in `src/App.js`:
```javascript
import { AuthProvider } from './context/SupabaseAuthContext';
```

## Benefits of Supabase:
✅ Real PostgreSQL database
✅ Built-in authentication
✅ Real-time subscriptions
✅ Row Level Security
✅ Auto-generated APIs
✅ Free tier available