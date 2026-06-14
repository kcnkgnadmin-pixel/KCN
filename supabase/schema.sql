create table if not exists staff_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null check (role in ('admin', 'collector')),
  created_at timestamptz not null default now()
);

create table if not exists channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  rate numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists channel_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  override_price numeric(10, 2),
  created_at timestamptz not null default now()
);

create table if not exists channel_group_items (
  group_id uuid not null references channel_groups(id) on delete cascade,
  channel_id uuid not null references channels(id) on delete cascade,
  primary key (group_id, channel_id)
);

create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('TV', 'Internet', 'Combo')),
  charge numeric(10, 2) not null,
  validity_days integer not null default 30,
  channel_group_id uuid references channel_groups(id),
  internet_speed_mbps integer,
  data_limit text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  address text not null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  set_top_box_no text not null,
  card_no text not null,
  alternate_set_top_box_no text,
  alternate_card_no text,
  current_plan_id uuid references plans(id),
  internet_plan_id uuid references plans(id),
  combo_plan_id uuid references plans(id),
  plan_valid_till timestamptz not null,
  pending_amount numeric(10, 2) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists set_top_box_records (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  set_top_box_no text not null,
  card_no text not null,
  kind text not null check (kind in ('primary', 'alternate', 'repair-loaner')),
  active boolean not null default true,
  issued_at timestamptz not null default now(),
  returned_at timestamptz,
  note text
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  amount numeric(10, 2) not null,
  mode text not null check (mode in ('UPI', 'Cash')),
  collected_by uuid references staff_users(id),
  paid_at timestamptz not null default now(),
  notes text
);

create index if not exists idx_customers_status on customers(status);
create index if not exists idx_customers_pending_amount on customers(pending_amount);
create index if not exists idx_customers_plan_valid_till on customers(plan_valid_till);
create index if not exists idx_payments_paid_at on payments(paid_at);
create index if not exists idx_payments_customer_id on payments(customer_id);
