-- ============================================================
-- DJ, ponme esta canción... — esquema inicial
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- events (fiestas)
-- ------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  dj_user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_events_code on public.events (code);
create index if not exists idx_events_dj_user_id on public.events (dj_user_id);

-- ------------------------------------------------------------
-- requests (peticiones de canciones)
-- ------------------------------------------------------------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  external_song_id text not null,
  title text not null,
  artist text not null,
  artwork_url text,
  status text not null default 'active' check (status in ('active', 'played', 'rejected')),
  votes_count integer not null default 1,
  created_at timestamptz not null default now(),
  played_at timestamptz,
  rejected_at timestamptz
);

create index if not exists idx_requests_event_id on public.requests (event_id);
create index if not exists idx_requests_status on public.requests (event_id, status);
-- Solo puede existir una petición ACTIVA por canción dentro de una fiesta.
create unique index if not exists uq_requests_active_song
  on public.requests (event_id, external_song_id)
  where status = 'active';

-- ------------------------------------------------------------
-- votes (apoyos)
-- ------------------------------------------------------------
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  anonymous_user_id text not null,
  created_at timestamptz not null default now(),
  unique (request_id, anonymous_user_id)
);

create index if not exists idx_votes_request_id on public.votes (request_id);

-- ------------------------------------------------------------
-- Trigger: mantener votes_count sincronizado
-- ------------------------------------------------------------
create or replace function public.recalc_votes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.requests
      set votes_count = votes_count + 1
      where id = new.request_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.requests
      set votes_count = greatest(votes_count - 1, 0)
      where id = old.request_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_votes_after_insert on public.votes;
create trigger trg_votes_after_insert
  after insert on public.votes
  for each row execute function public.recalc_votes_count();

drop trigger if exists trg_votes_after_delete on public.votes;
create trigger trg_votes_after_delete
  after delete on public.votes
  for each row execute function public.recalc_votes_count();

-- ------------------------------------------------------------
-- Función: crear petición o votar si ya existe (evita duplicados
-- en condiciones de carrera gracias al índice único).
-- ------------------------------------------------------------
create or replace function public.create_or_support_request(
  p_event_id uuid,
  p_external_song_id text,
  p_title text,
  p_artist text,
  p_artwork_url text,
  p_anonymous_user_id text
)
returns table (
  request_id uuid,
  was_created boolean,
  votes_count integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request_id uuid;
  v_was_created boolean := false;
  v_votes_count integer;
begin
  if p_anonymous_user_id is null or length(trim(p_anonymous_user_id)) = 0 then
    raise exception 'anonymous_user_id requerido';
  end if;

  -- Asegura que la fiesta existe y está activa.
  perform 1 from public.events e where e.id = p_event_id and e.status = 'active';
  if not found then
    raise exception 'Fiesta no encontrada o cerrada';
  end if;

  begin
    insert into public.requests (event_id, external_song_id, title, artist, artwork_url)
    values (p_event_id, p_external_song_id, p_title, p_artist, p_artwork_url)
    returning id into v_request_id;
    v_was_created := true;
  exception when unique_violation then
    select id into v_request_id
      from public.requests
      where event_id = p_event_id
        and external_song_id = p_external_song_id
        and status = 'active';
  end;

  -- Registrar el voto inicial (creador) o el apoyo (ya existente).
  begin
    insert into public.votes (request_id, anonymous_user_id)
    values (v_request_id, p_anonymous_user_id);
  exception when unique_violation then
    null; -- ya había votado, no hacer nada
  end;

  select r.votes_count into v_votes_count from public.requests r where r.id = v_request_id;

  return query select v_request_id, v_was_created, v_votes_count;
end;
$$;

grant execute on function public.create_or_support_request(uuid, text, text, text, text, text) to anon, authenticated;

-- ------------------------------------------------------------
-- Función: generar código corto único para una fiesta
-- ------------------------------------------------------------
create or replace function public.generate_event_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text;
  i integer;
  exists_code boolean;
begin
  loop
    result := '';
    for i in 1..6 loop
      result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    select exists(select 1 from public.events where code = result) into exists_code;
    exit when not exists_code;
  end loop;
  return result;
end;
$$;

grant execute on function public.generate_event_code() to authenticated;
