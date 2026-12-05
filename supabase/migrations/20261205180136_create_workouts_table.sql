create table workouts(
    id uuid default gen_random_uuid() primary key,
    user_id uuid references profiles(id) on delete cascade,
    name text not null check (char_length(btrim(name)) >= 1 and char_length(name) <= 50),
    steps jsonb not null check (jsonb_typeof(steps) = 'array'),
    created_at timestamptz default now() not null
);

alter table workouts enable row level security;

create policy "User can view their workouts"
on workouts for select
to authenticated
using(user_id is null or (select auth.uid()) = user_id);

create policy "Users can upload workouts"
on workouts for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their workouts"
on workouts for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their workouts"
on workouts for delete
to authenticated
using ((select auth.uid()) = user_id);