-- ============================================================
-- プロフィールメーカー用テーブル（Supabase / PostgreSQL）
-- Supabase ダッシュボード → SQL Editor に貼って実行してください。
-- 何度実行しても大丈夫な書き方にしてあります。
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(btrim(name)) between 1 and 20),
  icon       text not null default '🐹' check (char_length(icon) <= 16),
  color      text not null default 'sakura' check (char_length(color) <= 32),
  favorite   text not null default '' check (char_length(favorite) <= 30),
  message    text not null default '' check (char_length(message) <= 60),
  created_at timestamptz not null default now()
);

-- 一覧表示（新しい順）を速くする
create index if not exists profiles_created_at_idx
  on public.profiles (created_at desc);

-- Row Level Security を有効化
alter table public.profiles enable row level security;

-- anon（ログインしていない訪問者）には select と insert だけ許可。
-- update / delete のポリシーは作らないので、書き換え・削除はできません。
drop policy if exists "profiles are viewable by everyone" on public.profiles;
create policy "profiles are viewable by everyone"
  on public.profiles
  for select
  to anon
  using (true);

drop policy if exists "anyone can add a profile" on public.profiles;
create policy "anyone can add a profile"
  on public.profiles
  for insert
  to anon
  with check (
    char_length(btrim(name)) between 1 and 20
    and char_length(icon) <= 16
    and char_length(color) <= 32
    and char_length(favorite) <= 30
    and char_length(message) <= 60
  );

-- テーブルへの権限（RLSポリシーと両方必要）
grant select, insert on public.profiles to anon;
