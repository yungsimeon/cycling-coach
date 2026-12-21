create table wahoo_connections(
    id uuid default gen_random_uuid() primary key,
    user_id uuid not null references profiles(id) on delete cascade unique,
    wahoo_user_id bigint not null unique,
    access_token text not null,
    refresh_token text not null,
    expires_at timestamptz not null,
    created_at timestamptz default now() not null
);

alter table wahoo_connections enable row level security;

-- No create policies deliberately, so that browser can't do anything with that table. Only the server using the service role key.
