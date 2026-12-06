-- =====================================================================
-- Production database for the Youth Resilience & Wellness App
-- Target: Supabase (Postgres + Auth). Paste into Supabase > SQL Editor.
--
-- Design rules this schema enforces IN THE DATABASE (not just the UI):
--   1. Anyone (signed in or not) can read PUBLISHED content only.
--   2. Only staff (editors + leads) can read drafts / items in review.
--   3. Editors can create and edit drafts and submit them for review,
--      but can NEVER publish.
--   4. Only program leads can publish, unpublish, edit live content, or delete.
--   5. There are NO tables for youth check-ins or reflections. That data
--      stays on each young person's device, so there is nothing for an
--      admin to access, by design.
--
-- STATUS: written as a starting point and not yet run against a live
-- Supabase project. Test it in a dev project first.
-- =====================================================================

-- ---------- Staff profiles ----------
create table if not exists public.staff (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role         text not null check (role in ('editor', 'lead')),
  created_at   timestamptz not null default now()
);
-- Add staff manually (Supabase dashboard) after they sign up / are invited:
--   insert into public.staff (user_id, display_name, role)
--   values ('<auth user id>', 'Dr. Example', 'lead');

create or replace function public.staff_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.staff where user_id = auth.uid()
$$;

-- ---------- Program content ----------
create table if not exists public.content_items (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in ('theme', 'announcement', 'activity', 'event', 'resource')),
  title         text not null check (char_length(title) between 1 and 120),
  summary       text,
  body          text,
  data          jsonb not null default '{}'::jsonb,   -- type-specific fields (month, start, category, url, ...)
  status        text not null default 'draft' check (status in ('draft', 'in_review', 'published', 'archived')),
  review_note   text,
  created_by    uuid references auth.users (id) default auth.uid(),
  submitted_by  uuid references auth.users (id),
  reviewed_by   uuid references auth.users (id),
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists content_items_type_status on public.content_items (type, status);

alter table public.content_items enable row level security;
alter table public.staff         enable row level security;

-- Public (youth) can read published content only
create policy "public reads published"
  on public.content_items for select
  using (status = 'published');

-- Staff can read everything
create policy "staff read all"
  on public.content_items for select
  using (public.staff_role() in ('editor', 'lead'));

-- Staff can create drafts or submit for review (never insert as published)
create policy "staff create drafts"
  on public.content_items for insert
  with check (
    public.staff_role() in ('editor', 'lead')
    and status in ('draft', 'in_review')
    and created_by = auth.uid()
  );

-- Editors: may only touch drafts / in-review items, and may not publish
create policy "editors update drafts"
  on public.content_items for update
  using (public.staff_role() = 'editor' and status in ('draft', 'in_review'))
  with check (public.staff_role() = 'editor' and status in ('draft', 'in_review'));

-- Leads: full control
create policy "leads update anything"
  on public.content_items for update
  using (public.staff_role() = 'lead')
  with check (public.staff_role() = 'lead');

create policy "leads delete"
  on public.content_items for delete
  using (public.staff_role() = 'lead');

-- Editors may delete their own drafts
create policy "editors delete own drafts"
  on public.content_items for delete
  using (public.staff_role() = 'editor' and status = 'draft' and created_by = auth.uid());

-- Staff table: staff can see the staff list; only leads manage it
create policy "staff read staff"  on public.staff for select using (public.staff_role() is not null);
create policy "leads manage staff" on public.staff for all
  using (public.staff_role() = 'lead') with check (public.staff_role() = 'lead');

-- ---------- Audit log (append-only) ----------
create table if not exists public.audit_log (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid references auth.users (id),
  action     text not null,
  item_id    uuid,
  item_title text,
  note       text
);
alter table public.audit_log enable row level security;
create policy "staff read log" on public.audit_log for select using (public.staff_role() is not null);
-- No insert/update/delete policies: rows are written only by the trigger below.

create or replace function public.log_content_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into audit_log (actor, action, item_id, item_title) values (auth.uid(), 'created', new.id, new.title);
  elsif tg_op = 'UPDATE' then
    new.updated_at := now();
    if new.status is distinct from old.status then
      if new.status = 'published' then
        new.published_at := now();
        new.reviewed_by  := auth.uid();
      elsif new.status = 'in_review' then
        new.submitted_by := auth.uid();
      end if;
      insert into audit_log (actor, action, item_id, item_title, note)
      values (auth.uid(), 'status: ' || old.status || ' -> ' || new.status, new.id, new.title, new.review_note);
    else
      insert into audit_log (actor, action, item_id, item_title) values (auth.uid(), 'edited', new.id, new.title);
    end if;
  elsif tg_op = 'DELETE' then
    insert into audit_log (actor, action, item_id, item_title) values (auth.uid(), 'deleted', old.id, old.title);
    return old;
  end if;
  return new;
end $$;

drop trigger if exists content_items_audit on public.content_items;
create trigger content_items_audit
  before insert or update or delete on public.content_items
  for each row execute function public.log_content_change();

-- =====================================================================
-- Intentionally absent: any table for youth check-ins, reflections,
-- resource kits or practice history. Keep it that way unless the program,
-- families and advisors agree on an opt-in, anonymous, aggregate design.
-- =====================================================================
