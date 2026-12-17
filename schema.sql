-- PAEM10 Akademi başlangıç şeması
-- Supabase SQL Editor'da tamamını çalıştırın.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  duration_minutes integer not null default 30 check (duration_minutes between 1 and 300),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  correct_index integer not null check (correct_index >= 0 and correct_index < jsonb_array_length(options)),
  explanation text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  exam_id uuid not null references public.exams(id) on delete cascade,
  total_questions integer not null,
  correct_count integer not null,
  wrong_count integer not null,
  blank_count integer not null,
  net_score numeric(8,2) not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

-- Profil oluşturma: rol daima student; kullanıcı metadata'sından rol alınmaz.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'student')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.questions enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own name" on public.profiles;
create policy "profiles update own name" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = 'student');

drop policy if exists "published exams visible" on public.exams;
create policy "published exams visible" on public.exams for select to authenticated using (published = true or public.is_admin());
drop policy if exists "admins manage exams" on public.exams;
create policy "admins manage exams" on public.exams for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "questions for published exams" on public.questions;
create policy "questions for published exams" on public.questions for select to authenticated using (public.is_admin() or exists(select 1 from public.exams e where e.id = exam_id and e.published = true));
drop policy if exists "admins manage questions" on public.questions;
create policy "admins manage questions" on public.questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "users read own attempts" on public.attempts;
create policy "users read own attempts" on public.attempts for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "users create own attempts" on public.attempts;
create policy "users create own attempts" on public.attempts for insert to authenticated with check (user_id = auth.uid());

-- Puanlama veritabanında yapılır; cevap anahtarı öğrenci tarayıcısına gönderilmez.
create or replace function public.submit_exam(p_exam_id uuid, p_answers jsonb)
returns table(total_questions integer, correct_count integer, wrong_count integer, blank_count integer, net_score numeric)
language plpgsql security definer
set search_path = public
as $$
declare
  v_total integer;
  v_correct integer;
  v_wrong integer;
  v_blank integer;
  v_net numeric(8,2);
begin
  if auth.uid() is null then raise exception 'Giriş yapmanız gerekiyor.'; end if;
  if not exists(select 1 from public.exams where id = p_exam_id and published = true) then
    raise exception 'Sınav bulunamadı veya yayında değil.';
  end if;
  select count(*) into v_total from public.questions where exam_id = p_exam_id;
  if v_total = 0 then raise exception 'Bu sınavda henüz soru yok.'; end if;
  select
    count(*) filter (where (p_answers ? q.id::text) and (p_answers->>q.id::text)::integer = q.correct_index),
    count(*) filter (where (p_answers ? q.id::text) and (p_answers->>q.id::text)::integer <> q.correct_index),
    count(*) filter (where not (p_answers ? q.id::text))
  into v_correct, v_wrong, v_blank
  from public.questions q where q.exam_id = p_exam_id;
  v_net := v_correct - v_wrong::numeric / 4;
  insert into public.attempts(user_id, exam_id, total_questions, correct_count, wrong_count, blank_count, net_score)
  values(auth.uid(), p_exam_id, v_total, v_correct, v_wrong, v_blank, v_net);
  return query select v_total, v_correct, v_wrong, v_blank, v_net;
end;
$$;
revoke all on function public.submit_exam(uuid,jsonb) from public;
grant execute on function public.submit_exam(uuid,jsonb) to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.exams to authenticated;
grant select, insert, update, delete on public.questions to authenticated;
grant select, insert on public.attempts to authenticated;
grant select on public.answer_key_view to authenticated;

-- İlk yönetici rolünü yalnızca kendi kullanıcı UUID'nizi doğruladıktan sonra
-- Supabase SQL Editor'da elle verin:
-- update public.profiles set role = 'admin' where id = 'AUTH_USER_UUID';
