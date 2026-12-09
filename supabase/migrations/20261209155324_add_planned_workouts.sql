create table planned_workouts(
    id uuid default gen_random_uuid() PRIMARY key not null,
    user_id uuid references profiles(id) on delete cascade not null,
    workout_id uuid references workouts(id) on delete restrict not null,
    day date not null,
    source text not null check(source in ('user', 'plan')),
    ride_id uuid references rides(id) on delete set null,
    created_at timestamptz default now() not null,
    unique (user_id, day)
);

alter table planned_workouts enable row level security;

create policy "Users can view their planned workout"
on planned_workouts for select
to authenticated
using ((select auth.uid()) = user_id);


create policy "Users can update their planned workout"
on planned_workouts for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id
and exists (select 1 from workouts where workouts.id = workout_id)
and (ride_id is null or exists (select 1 from rides where rides.id = ride_id))
);


create policy "Users can create their own planned workout"
on planned_workouts for insert
to authenticated
with check ((select auth.uid()) = user_id
and exists (select 1 from workouts where workouts.id = workout_id)
and (ride_id is null or exists (select 1 from rides where rides.id = ride_id))
);


create policy "Users can delete their planned workout"
on planned_workouts for delete
to authenticated
using ((select auth.uid()) = user_id);