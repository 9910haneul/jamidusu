-- 결제 붙이기 (Supabase > SQL Editor 에 붙여 넣고 Run)
-- 1) 가격 표: 누구나 읽을 수 있고, 고치는 건 관리자(대시보드)만.
create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  price int not null default 3900
);
insert into public.app_settings (id, price) values (1, 3900) on conflict (id) do update set price = 3900;
alter table public.app_settings enable row level security;
drop policy if exists "settings read" on public.app_settings;
create policy "settings read" on public.app_settings for select to anon, authenticated using (true);
grant select on public.app_settings to anon, authenticated;

-- 2) 주문/결제 표: 손님은 자기 주문만 만들고 볼 수 있어요. '결제 완료'로 바꾸는 건 서버 함수만 해요.
create table if not exists public.payments (
  order_id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  amount int not null,
  input jsonb not null,
  status text not null default 'ready',
  payment_key text,              -- 네이버페이 결제번호(paymentId)
  method text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
alter table public.payments enable row level security;
drop policy if exists "own pay select" on public.payments;
drop policy if exists "own pay insert" on public.payments;
create policy "own pay select" on public.payments for select to authenticated using (auth.uid() = user_id);
create policy "own pay insert" on public.payments for insert to authenticated
  with check (auth.uid() = user_id and status = 'ready' and payment_key is null and paid_at is null
              and amount = (select price from public.app_settings where id = 1));
grant select, insert on public.payments to authenticated;

-- 3) 풀이 기록은 이제 결제가 끝나면 서버 함수만 저장해요. (손님이 직접 넣지 못하게)
drop policy if exists "own rows insert" on public.readings;
revoke insert on public.readings from authenticated;

-- 4) 네이버페이·카카오페이 (2026-12 추가). 이미 위를 실행했어도 이것만 다시 Run 하면 돼요.
--    provider: naver / kakao,  payment_key: 네이버페이 paymentId 또는 카카오페이 tid
alter table public.payments add column if not exists provider text;
