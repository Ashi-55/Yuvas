-- YUVAS Pest Control platform – initial schema (PostgreSQL / Supabase)
-- The prototype's in-browser store (src/core/store.ts) mirrors these tables and the accept_booking() function.
-- No secrets live in this file. Service-role keys must only ever be used server-side (Edge Functions).

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type user_role as enum ('customer', 'technician', 'admin');
create type approval_state as enum ('pending', 'approved', 'rejected', 'suspended');
create type booking_status as enum ('requested','confirmed','assigned','on_the_way','arrived','otp_verified','in_progress','completed','payment_pending','payment_completed','rescheduled','cancelled');
create type booking_kind as enum ('instant','inspection','quote','amc');
create type pay_method as enum ('online','cash');
create type pay_status as enum ('pending','paid','refunded');

-- ---------- identity ----------
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'customer',
  full_name text not null,
  phone text unique,
  email text,
  language text not null default 'en' check (language in ('en','ta')),
  created_at timestamptz not null default now()
);
create table customers (
  id uuid primary key references users(id) on delete cascade,
  customer_type text not null default 'residential' check (customer_type in ('residential','commercial')),
  company_name text, referral_code text unique, blocked boolean not null default false
);
create table admins (id uuid primary key references users(id) on delete cascade, title text);
create table customer_addresses (
  id uuid primary key default gen_random_uuid(), customer_id uuid not null references customers(id) on delete cascade,
  label text not null, line text not null, area text not null, pin text, lat double precision, lng double precision
);

-- ---------- catalogue ----------
create table service_categories (id text primary key, name text not null, sort int default 0);
create table services (
  id text primary key, category_id text references service_categories(id), name text not null, tagline text, description text,
  benefits text[] default '{}', procedure text[] default '{}', safety text[] default '{}', faqs jsonb default '[]',
  image_path text, warranty_months int not null default 3, inspection_charge numeric(10,2) not null default 0,
  discount_pct numeric(5,2) not null default 0, online_pay boolean not null default true, cash_pay boolean not null default true,
  enabled boolean not null default true, proposed boolean not null default false
);
create table service_pricing (   -- property-based pricing: price = base_price * multiplier
  service_id text references services(id) on delete cascade, size_id text not null, label text not null,
  property_type text not null check (property_type in ('residential','commercial')),
  base_price numeric(10,2) not null, multiplier numeric(5,2) not null default 1, primary key (service_id, size_id)
);
create table service_areas (id text primary key, name text not null unique, lat double precision, lng double precision);

-- ---------- technicians ----------
create table technicians (
  id uuid primary key references users(id) on delete cascade, address text, experience_years int default 0,
  approval approval_state not null default 'pending', availability text not null default 'offline' check (availability in ('online','offline')),
  rating numeric(2,1) default 0, photo_path text, documents jsonb default '[]',   -- [{kind,file_path,verified}]
  bank_holder text, bank_account_enc text, bank_ifsc text, created_at timestamptz default now()
);
create table technician_skills (technician_id uuid references technicians(id) on delete cascade, service_id text references services(id) on delete cascade, primary key (technician_id, service_id));
create table technician_areas  (technician_id uuid references technicians(id) on delete cascade, area_id text references service_areas(id) on delete cascade, primary key (technician_id, area_id));
create table technician_availability (id uuid primary key default gen_random_uuid(), technician_id uuid references technicians(id) on delete cascade, weekday int check (weekday between 0 and 6), start_time time, end_time time);

-- ---------- bookings ----------
create sequence booking_seq start 10001;
create table bookings (
  id text primary key default ('YP-' || nextval('booking_seq')),
  customer_id uuid not null references customers(id), service_id text not null references services(id), kind booking_kind not null default 'instant',
  property_type text not null, size_id text not null, address_id uuid references customer_addresses(id), address_snapshot jsonb not null,
  scheduled_date date not null, slot text not null, notes text, pay_method pay_method not null default 'cash', paid boolean not null default false,
  price numeric(10,2) not null default 0, discount numeric(10,2) not null default 0, coupon_code text, total numeric(10,2) not null default 0,
  status booking_status not null default 'requested', technician_id uuid references technicians(id), start_otp text not null default lpad((floor(random()*9000)+1000)::int::text,4,'0'),
  rejected_by uuid[] not null default '{}', quote jsonb, amc_contract_id uuid, created_by uuid references users(id), created_at timestamptz not null default now()
);
create index on bookings (status, service_id, scheduled_date);
create index on bookings (technician_id); create index on bookings (customer_id);
create table booking_status_history (id bigserial primary key, booking_id text references bookings(id) on delete cascade, status booking_status not null, changed_by uuid, note text, at timestamptz default now());
create table technician_assignments (  -- one active assignment per booking enforced by the partial unique index below
  id uuid primary key default gen_random_uuid(), booking_id text not null references bookings(id) on delete cascade, technician_id uuid not null references technicians(id),
  state text not null default 'active' check (state in ('active','withdrawn','withdraw_requested','completed')), withdraw_reason text, assigned_at timestamptz default now(), released_at timestamptz
);
create unique index one_active_assignment on technician_assignments (booking_id) where state in ('active','withdraw_requested');
create table service_reports (booking_id text primary key references bookings(id) on delete cascade, chemicals text, treatment_notes text, areas_treated text, checklist jsonb, signature_path text, completed_at timestamptz default now());
create table service_photographs (id uuid primary key default gen_random_uuid(), booking_id text references bookings(id) on delete cascade, kind text check (kind in ('customer','before','after')), storage_path text not null, uploaded_by uuid);

-- ---------- money ----------
create table payments (id uuid primary key default gen_random_uuid(), booking_id text references bookings(id), contract_id uuid, method pay_method not null, amount numeric(10,2) not null, status pay_status not null default 'pending', gateway_ref text, paid_at timestamptz, created_at timestamptz default now());
create table invoices (id uuid primary key default gen_random_uuid(), number text unique not null, booking_id text unique references bookings(id), customer_id uuid references customers(id), total numeric(10,2) not null, gst_rate numeric(4,2) not null default 18, issued_at timestamptz default now());
create table technician_wallets (technician_id uuid primary key references technicians(id) on delete cascade, balance numeric(12,2) not null default 0 check (balance >= 0));
create table wallet_transactions (id uuid primary key default gen_random_uuid(), technician_id uuid references technicians(id), kind text check (kind in ('credit','debit')), amount numeric(12,2) not null, booking_id text references bookings(id), note text, at timestamptz default now());
create table withdrawal_requests (id uuid primary key default gen_random_uuid(), technician_id uuid references technicians(id), amount numeric(12,2) not null, status text not null default 'pending' check (status in ('pending','approved','rejected')), decided_by uuid references admins(id), created_at timestamptz default now());
create table coupons (code text primary key, label text, kind text check (kind in ('flat','percent')), value numeric(10,2), min_order numeric(10,2) default 0, active boolean default true, expires_on date, uses int default 0);

-- ---------- engagement ----------
create table reviews (id uuid primary key default gen_random_uuid(), booking_id text unique references bookings(id), customer_id uuid references customers(id), technician_id uuid references technicians(id), rating int not null check (rating between 1 and 5), body text, tags text[], created_at timestamptz default now());
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid references users(id) on delete cascade, audience text, title text not null, body text, booking_id text, read boolean default false, created_at timestamptz default now());
create table maintenance_plans (id text primary key, name text, frequency text check (frequency in ('monthly','quarterly','half-yearly','annual')), visits int, property_type text, price numeric(10,2), active boolean default true);
create table maintenance_contracts (id uuid primary key default gen_random_uuid(), customer_id uuid references customers(id), plan_id text references maintenance_plans(id), address_id uuid references customer_addresses(id), starts_on date, ends_on date, status text default 'active', auto_renew boolean default true, visits jsonb default '[]');
create table support_tickets (id uuid primary key default gen_random_uuid(), customer_id uuid references customers(id), booking_id text references bookings(id), kind text, subject text, status text default 'open', messages jsonb default '[]', created_at timestamptz default now());
create table audit_logs (id bigserial primary key, actor uuid, action text not null, entity text, at timestamptz default now());

-- =====================================================================================================
-- ATOMIC JOB ACCEPTANCE – first technician wins; everyone else gets accepted = false.
-- =====================================================================================================
create or replace function accept_booking(p_booking text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_tech uuid := auth.uid(); v_ok boolean;
begin
  if not exists (select 1 from technicians t where t.id = v_tech and t.approval = 'approved') then raise exception 'technician not approved'; end if;
  -- single-statement compare-and-set: the row lock serialises concurrent callers
  update bookings b set technician_id = v_tech, status = 'assigned'
   where b.id = p_booking and b.technician_id is null and b.status in ('confirmed','rescheduled')
     and not (v_tech = any (b.rejected_by))
     and exists (select 1 from technician_skills s where s.technician_id = v_tech and s.service_id = b.service_id)
     and exists (select 1 from technician_areas ta join service_areas a on a.id = ta.area_id where ta.technician_id = v_tech and a.name = b.address_snapshot->>'area')
  returning true into v_ok;
  if v_ok is null then return false; end if;
  insert into technician_assignments (booking_id, technician_id) values (p_booking, v_tech);
  insert into booking_status_history (booking_id, status, changed_by) values (p_booking, 'assigned', v_tech);
  insert into notifications (user_id, title, body, booking_id) select customer_id, 'Technician assigned', 'Your technician is on the way soon', id from bookings where id = p_booking;
  insert into notifications (audience, title, body, booking_id) values ('admin', 'Technician assigned', 'Booking ' || p_booking || ' accepted', p_booking);
  return true;
end $$;

-- withdrawal: free before service start, admin approval afterwards
create or replace function withdraw_from_booking(p_booking text, p_reason text) returns text
language plpgsql security definer set search_path = public as $$
declare v_status booking_status;
begin
  select status into v_status from bookings where id = p_booking and technician_id = auth.uid() for update;
  if v_status is null then raise exception 'not your booking'; end if;
  if v_status in ('otp_verified','in_progress') then
    update technician_assignments set state = 'withdraw_requested', withdraw_reason = p_reason where booking_id = p_booking and state = 'active';
    insert into notifications (audience, title, body, booking_id) values ('admin','Withdrawal approval needed', p_reason, p_booking);
    return 'requested';
  end if;
  update technician_assignments set state = 'withdrawn', released_at = now(), withdraw_reason = p_reason where booking_id = p_booking and state = 'active';
  update bookings set technician_id = null, status = 'confirmed', rejected_by = array_append(rejected_by, auth.uid()) where id = p_booking;
  return 'released';
end $$;

-- record every status change automatically
create or replace function log_status() returns trigger language plpgsql as $$
begin if tg_op = 'INSERT' or new.status is distinct from old.status then insert into booking_status_history (booking_id, status, changed_by) values (new.id, new.status, auth.uid()); end if; return new; end $$;
create trigger trg_booking_status after insert or update on bookings for each row execute function log_status();

-- =====================================================================================================
-- ROW LEVEL SECURITY
-- =====================================================================================================
create or replace function current_role_is(r user_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from users where id = auth.uid() and role = r) $$;

alter table users enable row level security; alter table customers enable row level security; alter table customer_addresses enable row level security; alter table technicians enable row level security;
alter table bookings enable row level security; alter table payments enable row level security; alter table invoices enable row level security; alter table notifications enable row level security;
alter table technician_wallets enable row level security; alter table wallet_transactions enable row level security; alter table withdrawal_requests enable row level security; alter table reviews enable row level security;
alter table service_reports enable row level security; alter table service_photographs enable row level security; alter table maintenance_contracts enable row level security; alter table support_tickets enable row level security; alter table audit_logs enable row level security;
alter table services enable row level security; alter table service_pricing enable row level security; alter table coupons enable row level security; alter table booking_status_history enable row level security; alter table technician_assignments enable row level security;

create policy admin_all_users on users for all using (current_role_is('admin'));
create policy self_user on users for select using (id = auth.uid());
create policy self_customer on customers for all using (id = auth.uid() or current_role_is('admin'));
create policy own_addresses on customer_addresses for all using (customer_id = auth.uid() or current_role_is('admin'));
create policy catalogue_read on services for select using (enabled or current_role_is('admin'));
create policy catalogue_admin on services for all using (current_role_is('admin'));
create policy pricing_read on service_pricing for select using (true);
create policy pricing_admin on service_pricing for all using (current_role_is('admin'));
create policy coupons_read on coupons for select using (active);
create policy coupons_admin on coupons for all using (current_role_is('admin'));

create policy tech_self on technicians for select using (id = auth.uid() or current_role_is('admin'));
create policy tech_update_self on technicians for update using (id = auth.uid()) with check (id = auth.uid() and approval = (select approval from technicians where id = auth.uid())); -- cannot self-approve
create policy tech_admin on technicians for all using (current_role_is('admin'));

-- customers see their bookings; technicians see assigned jobs AND open requests matching their approved skills/areas
create policy booking_customer on bookings for select using (customer_id = auth.uid());
create policy booking_customer_insert on bookings for insert with check (customer_id = auth.uid() and status = 'requested');
create policy booking_tech_assigned on bookings for select using (technician_id = auth.uid());
create policy booking_tech_open on bookings for select using (
  technician_id is null and status in ('confirmed','rescheduled') and exists (select 1 from technicians t where t.id = auth.uid() and t.approval = 'approved' and t.availability = 'online')
  and exists (select 1 from technician_skills s where s.technician_id = auth.uid() and s.service_id = bookings.service_id)
  and exists (select 1 from technician_areas ta join service_areas a on a.id = ta.area_id where ta.technician_id = auth.uid() and a.name = bookings.address_snapshot->>'area'));
create policy booking_admin on bookings for all using (current_role_is('admin'));
-- technicians progress their own jobs only; assignment itself happens exclusively through accept_booking()
create policy booking_tech_progress on bookings for update using (technician_id = auth.uid()) with check (technician_id = auth.uid());

create policy payments_own on payments for select using (exists (select 1 from bookings b where b.id = booking_id and (b.customer_id = auth.uid() or b.technician_id = auth.uid())) or current_role_is('admin'));
create policy invoices_own on invoices for select using (customer_id = auth.uid() or current_role_is('admin'));
create policy notif_own on notifications for select using (user_id = auth.uid() or (audience = 'admin' and current_role_is('admin')));
create policy notif_update on notifications for update using (user_id = auth.uid() or (audience = 'admin' and current_role_is('admin')));
create policy wallet_own on technician_wallets for select using (technician_id = auth.uid() or current_role_is('admin'));
create policy wtx_own on wallet_transactions for select using (technician_id = auth.uid() or current_role_is('admin'));
create policy wd_own on withdrawal_requests for select using (technician_id = auth.uid() or current_role_is('admin'));
create policy wd_insert on withdrawal_requests for insert with check (technician_id = auth.uid() and status = 'pending');
create policy wd_admin on withdrawal_requests for update using (current_role_is('admin'));
create policy reviews_read on reviews for select using (true);
create policy reviews_insert on reviews for insert with check (customer_id = auth.uid());
create policy report_access on service_reports for all using (exists (select 1 from bookings b where b.id = booking_id and (b.technician_id = auth.uid() or b.customer_id = auth.uid())) or current_role_is('admin'));
create policy photos_access on service_photographs for all using (exists (select 1 from bookings b where b.id = booking_id and (b.technician_id = auth.uid() or b.customer_id = auth.uid())) or current_role_is('admin'));
create policy contracts_own on maintenance_contracts for all using (customer_id = auth.uid() or current_role_is('admin'));
create policy tickets_own on support_tickets for all using (customer_id = auth.uid() or current_role_is('admin'));
create policy history_read on booking_status_history for select using (exists (select 1 from bookings b where b.id = booking_id and (b.customer_id = auth.uid() or b.technician_id = auth.uid())) or current_role_is('admin'));
create policy assign_read on technician_assignments for select using (technician_id = auth.uid() or current_role_is('admin'));
create policy audit_admin on audit_logs for select using (current_role_is('admin'));

revoke all on function accept_booking(text) from public; grant execute on function accept_booking(text) to authenticated;
revoke all on function withdraw_from_booking(text, text) from public; grant execute on function withdraw_from_booking(text, text) to authenticated;

-- ---------- realtime: status changes reach all three apps ----------
alter publication supabase_realtime add table bookings, notifications, technician_assignments, payments, withdrawal_requests;
-- storage buckets (create in dashboard or via CLI): service-images (public), booking-photos (private), technician-documents (private, admin-only read)
