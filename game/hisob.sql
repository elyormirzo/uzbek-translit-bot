-- O'yin yutug'i: har bir odamga bitta qator, uni faqat o'zi ko'radi va o'zgartiradi
create table public.bekat_saqlov (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  malumot jsonb not null check (jsonb_typeof(malumot) = 'object' and octet_length(malumot::text) < 65536),
  rev integer not null default 1 check (rev > 0),
  yangilandi timestamptz not null default now()
);
alter table public.bekat_saqlov enable row level security;
revoke all on public.bekat_saqlov from anon, authenticated;
grant select, insert, update, delete on public.bekat_saqlov to authenticated;
create policy "o'zi ko'radi" on public.bekat_saqlov for select to authenticated using ((select auth.uid()) = user_id);
create policy "o'zi qo'shadi" on public.bekat_saqlov for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "o'zi yangilaydi" on public.bekat_saqlov for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "o'zi o'chiradi" on public.bekat_saqlov for delete to authenticated using ((select auth.uid()) = user_id);
