create table health_events(
    id uuid default gen_random_uuid() PRIMARY KEY,
    user_id uuid not null references profiles(id) on delete cascade,
    type text not null check (type in ('sick', 'injured', 'travel')),
    start_date date not null,
    end_date date,
    note text check (char_length(btrim(note)) >= 1 and char_length(note) <= 500),
    created_at timestamptz default now() not null,
    constraint end_after_start check (end_date >= start_date)
);

alter table health_events enable row level security;


create policy "Users can view their events"
on health_events for select
to authenticated
using ((select auth.uid()) = user_id);


create policy "Users can upload their events"
on health_events for insert 
to authenticated
with check ((select auth.uid()) = user_id);


create policy "Users can update their own events"
on health_events for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);


create policy "Users can delete their own events"
on health_events for delete
to authenticated
using ((select auth.uid()) = user_id);
