-- Exercises can be corrected, added or hidden without an app build. A row wins over what is packed inside the app (matched by name).
create table if not exists public.exercise_library (
  id integer generated always as identity (start with 9001) primary key,
  name text not null check (length(name) between 2 and 80),
  before_url text check (before_url ~ '^https://jzctsfvowmuowfxaiayy\.supabase\.co/storage/v1/object/public/'),
  after_url text check (after_url ~ '^https://jzctsfvowmuowfxaiayy\.supabase\.co/storage/v1/object/public/'),
  muscle text, equipment text, cue text, tempo text,
  sets integer check (sets between 1 and 10),
  reps integer check (reps between 1 and 3600),
  rest integer check (rest between 0 and 600),
  metric text check (metric in ('strength', 'time')),
  hidden boolean not null default false,
  replace_with text,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  check (after_url is null or before_url is not null)
);
create unique index if not exists exercise_library_name_idx on public.exercise_library (lower(name));
alter table public.exercise_library enable row level security;
revoke all on public.exercise_library from anon, authenticated;
grant select on public.exercise_library to anon, authenticated;
drop policy if exists "exercise_library read active" on public.exercise_library;
create policy "exercise_library read active" on public.exercise_library for select to anon, authenticated using (active);
