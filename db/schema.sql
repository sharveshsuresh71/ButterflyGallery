-- Run once in the Neon SQL editor.
-- One saved garden per signed-in Clerk user. user_id is the Clerk user id (sub claim).
create table if not exists saved_gardens (
  user_id    text primary key,
  settings   jsonb not null,
  updated_at timestamptz not null default now()
);
