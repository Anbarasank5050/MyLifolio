create table if not exists public.user_learning_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  app_state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_learning_data enable row level security;

grant select, insert, update, delete on public.user_learning_data to authenticated;

drop policy if exists "Users can read their own learning data" on public.user_learning_data;
create policy "Users can read their own learning data"
  on public.user_learning_data for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own learning data" on public.user_learning_data;
create policy "Users can create their own learning data"
  on public.user_learning_data for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own learning data" on public.user_learning_data;
create policy "Users can update their own learning data"
  on public.user_learning_data for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own learning data" on public.user_learning_data;
create policy "Users can delete their own learning data"
  on public.user_learning_data for delete
  to authenticated
  using ((select auth.uid()) = user_id);
