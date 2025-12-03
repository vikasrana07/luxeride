alter table users enable row level security;
alter table cars enable row level security;
alter table bookings enable row level security;
alter table reviews enable row level security;
alter table stripe_payments enable row level security;


/* ================================
🔵 USERS TABLE POLICIES
================================ */
/* ✔ Users can read their own profile */
create policy "Users can view own profile"
on users
for select
using (auth.uid() = id);

/* ✔ Users can update their own profile */
create policy "Users can update own profile"
on users
for update
using (auth.uid() = id)
with check (auth.uid() = id);

/* ✔ Admin can manage ALL users */

create policy "Admin can manage all users"
on users
for all
using (auth.jwt()->>'role' = 'admin');

/* ================================
🟢 CARS TABLE POLICIES
================================ */
/* ✔ Anyone can view cars */
create policy "Anyone can view cars"
on cars
for select
using (true);

/* ✔ Admin full access to cars */
create policy "Admin manage cars"
on cars
for all
using (auth.jwt()->>'role' = 'admin');

/* ================================
🟠 BOOKINGS TABLE POLICIES
================================ */
/* ✔ Users can create bookings for themselves */
create policy "User can create booking"
on bookings
for insert
with check (auth.uid() = user_id);

/* ✔ Users can read their own bookings */
create policy "User can view own bookings"
on bookings
for select
using (auth.uid() = user_id);

/* ✔ Stripe webhook (service_role) can update bookings */

create policy "Service role can update bookings"
on bookings
for update
to service_role
using (true)
with check (true);

/* ✔ Admin can manage all bookings */

create policy "Admin manage bookings"
on bookings
for all
using (auth.jwt()->>'role' = 'admin');

/* ================================
🟣 REVIEWS TABLE POLICIES
================================ */
/* ✔ Users can only post review if they booked & paid fully */


create policy "User can create review if booked"
on reviews
for insert
with check (
  exists (
    select 1
    from bookings b
    where b.user_id = auth.uid()
      and b.car_id = car_id
      and b.payment_status = 'Fully Paid'
  )
);

/* ✔ Anyone can read reviews */
create policy "Anyone can view reviews"
on reviews
for select
using (true);

/* ================================
🟡 STRIPE PAYMENTS TABLE POLICIES
================================ */
/* ✔ Stripe webhook insert */
create policy "stripe webhook can insert"
on stripe_payments
for insert
to service_role
with check (true);

/* ✔ Stripe webhook update */
create policy "stripe webhook can update"
on stripe_payments
for update
to service_role
using (true)
with check (true);

/* ✔ Users can view payments for their own bookings */

create policy "users can read their own payments"
on stripe_payments
for select
to authenticated
using (
  booking_id IN (
    select id from bookings where user_id = auth.uid()
  )
);

/* ✔ Users can create pending payments */


create policy "users can create pending payment"
on stripe_payments
for insert
to authenticated
with check (
  booking_id IN (
    select id from bookings where user_id = auth.uid()
  )
);

/* ✔ Admin can view all payments */
create policy "admin can view all payments"
on stripe_payments
for select
to authenticated
using (
  exists (
    select 1 
    from users 
    where users.id = auth.uid()
    and users.role = 'admin'
  )
);

/* ================================
🧩 USER SYNC TRIGGERS (Corrected)
================================ */

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


create or replace function public.handle_user_deleted()
returns trigger as $$
begin
  delete from public.users where id = old.id;
  return old;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_deleted
after delete on auth.users
for each row execute function public.handle_user_deleted();



create or replace function get_payments_kpis()
returns jsonb
language plpgsql
as $$
declare
  total_rev numeric := 0;
  last30_rev numeric := 0;
  status_counts jsonb := '[]'::jsonb;
begin
  -- Total revenue
  select coalesce(sum(amount), 0)
  into total_rev
  from stripe_payments
  where status = 'paid';

  -- Revenue in last 30 days
  select coalesce(sum(amount), 0)
  into last30_rev
  from stripe_payments
  where status = 'paid'
    and created_at >= now() - interval '30 days';

  -- Count by status
  select jsonb_agg(jsonb_build_object(
    'status', status,
    'count', count
  ))
  into status_counts
  from (
    select status, count(*) 
    from stripe_payments
    group by status
  ) t;

  return jsonb_build_object(
    'totalRevenue', total_rev,
    'last30Revenue', last30_rev,
    'counts', status_counts
  );
end;
$$;


CREATE POLICY "Only service role can modify cars"
ON cars
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Only service role can modify settings"
ON settings
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'car-images');


create or replace function payments_monthly_revenue()
returns table(month text, revenue bigint)
language sql
as $$
  select
    to_char(created_at, 'Mon') as month,
    sum(amount) as revenue
  from stripe_payments
  where created_at > now() - interval '12 months'
  group by 1
  order by min(created_at)
$$;


create or replace function payments_monthly_bookings()
returns table(month text, bookings bigint)
language sql
as $$
  select
    to_char(created_at, 'Mon') as month,
    count(*) as bookings
  from bookings
  where created_at > now() - interval '12 months'
  group by 1
  order by min(created_at)
$$;
