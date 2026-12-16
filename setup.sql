-- Supabase > SQL Editor 에 붙여 넣고 Run 을 누르세요.
create table if not exists public.readings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null,
  input jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.readings enable row level security;
-- 로그인한 사람은 자기 기록만 보고, 쓰고, 지울 수 있어요.
create policy "own rows select" on public.readings for select to authenticated using (auth.uid() = user_id);
create policy "own rows insert" on public.readings for insert to authenticated with check (auth.uid() = user_id);
create policy "own rows delete" on public.readings for delete to authenticated using (auth.uid() = user_id);
create index if not exists readings_user_created on public.readings (user_id, created_at desc);
-- 로그인한 사람에게 이 표를 쓸 권한을 줘요. (나머지는 위의 정책이 지켜 줘요)
grant select, insert, delete on public.readings to authenticated;
