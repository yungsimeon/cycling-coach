alter table rides
add column fastest_km_s integer check (fastest_km_s > 0);