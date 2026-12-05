alter table workouts
add column focus text not null check(focus in ('recovery', 'endurance', 'tempo', 'sweet_spot', 'threshold', 'vo2max', 'anaerobic', 'sprint'));
