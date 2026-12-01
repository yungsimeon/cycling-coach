alter table profiles
add column run_lthr integer check (run_lthr between 120 and 210);
