-- USERS TABLE
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text unique not null,
  phone text,
  role text check (role in ('admin', 'user')) default 'user',
  created_at timestamp with time zone default now()
);

-- CARS TABLE
create table public.cars (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null,
  model text,
  year int,
  type text,
  price_per_day numeric(10,2) not null,
  image_url text,
  is_featured  boolean default false,
  is_available boolean default true,
  description text,
  min_booking_amount numeric(10,2),
  created_at timestamp with time zone default now()
);

-- BOOKINGS TABLE
-- ✅ Ensure UUID extension
create extension if not exists "uuid-ossp";

-- ✅ Cars table
create table if not exists public.cars (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null,
  model text,
  year int,
  type text,
  price_per_day numeric(10,2) not null,
  image_url text,
  is_featured boolean default false,
  is_available boolean default true,
  description text,
  min_booking_amount numeric(10,2),
  created_at timestamp with time zone default now()
);

-- ✅ Bookings table
create table if not exists public.bookings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  car_id uuid references public.cars(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  total_price numeric(10, 2) not null,
  amount_paid numeric(10, 2) not null default 0,
  payment_option text check (payment_option in ('full', 'partial')) default 'full',
  payment_status text check (payment_status in ('Pending', 'Partially Paid', 'Fully Paid')) default 'Pending',
  created_at timestamp with time zone default now()
);

CREATE TABLE IF NOT EXISTS public.stripe_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  stripe_session_id TEXT,
  stripe_payment_intent TEXT,
  amount NUMERIC(10, 2),
  status TEXT,
  payment_type TEXT, -- full, partial, remaining
  created_at TIMESTAMPTZ DEFAULT NOW()
);
-- REVIEWS TABLE
create table public.reviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  car_id uuid references public.cars(id) on delete cascade,
  rating int check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default now()
);


CREATE TABLE settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency TEXT NOT NULL DEFAULT 'USD',
  site_title TEXT NOT NULL DEFAULT 'LuxeRide',
  site_description TEXT,
  meta_keywords TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);


