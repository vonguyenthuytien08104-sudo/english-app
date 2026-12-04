-- ============================================================================
-- EnglishForMe — Bảng lưu tiến độ học tập đa người dùng trên Supabase
-- Dán toàn bộ đoạn SQL này vào SQL Editor trong Supabase Dashboard rồi bấm Run
-- ============================================================================

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  current_week integer not null default 1,
  unlocked_weeks integer[] not null default array[1],
  week_records jsonb not null default '{}'::jsonb,
  quiz_history jsonb not null default '[]'::jsonb,
  streak_count integer not null default 0,
  daily_goal_minutes integer not null default 30 check (daily_goal_minutes in (30, 50)),
  settings jsonb not null default '{"showIPA": true, "speechRate": 0.75, "viewMode": "grid", "previewUnlockAll": false}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tự động cập nhật cột updated_at mỗi khi bản ghi được chỉnh sửa
create or replace function public.set_user_progress_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_progress_updated_at on public.user_progress;
create trigger trg_user_progress_updated_at
  before update on public.user_progress
  for each row
  execute function public.set_user_progress_updated_at();

-- Bật Row Level Security (RLS): Mỗi người dùng CHỈ xem/thêm/sửa dữ liệu của chính mình
alter table public.user_progress enable row level security;

drop policy if exists "Users can view their own progress" on public.user_progress;
create policy "Users can view their own progress"
  on public.user_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own progress" on public.user_progress;
create policy "Users can insert their own progress"
  on public.user_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own progress" on public.user_progress;
create policy "Users can update their own progress"
  on public.user_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own progress" on public.user_progress;
create policy "Users can delete their own progress"
  on public.user_progress
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Cấp quyền thao tác bảng cho người dùng đã đăng nhập (khắc phục lỗi 403)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.user_progress to authenticated;

-- Làm mới cache schema của Supabase API ngay lập tức
notify pgrst, 'reload schema';
