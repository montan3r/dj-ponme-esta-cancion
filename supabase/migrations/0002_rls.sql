-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.events enable row level security;
alter table public.requests enable row level security;
alter table public.votes enable row level security;

-- ------------------------------------------------------------
-- events
-- ------------------------------------------------------------

-- Cualquiera (anon o autenticado) puede leer una fiesta activa
-- si conoce su código (necesario para /party/[code]).
drop policy if exists "public can read active events" on public.events;
create policy "public can read active events"
  on public.events for select
  to anon, authenticated
  using (status = 'active' or dj_user_id = auth.uid());

-- Solo el DJ dueño puede crear fiestas a su propio nombre.
drop policy if exists "dj can insert own events" on public.events;
create policy "dj can insert own events"
  on public.events for insert
  to authenticated
  with check (dj_user_id = auth.uid());

-- Solo el DJ dueño puede modificar/cerrar su fiesta.
drop policy if exists "dj can update own events" on public.events;
create policy "dj can update own events"
  on public.events for update
  to authenticated
  using (dj_user_id = auth.uid())
  with check (dj_user_id = auth.uid());

-- ------------------------------------------------------------
-- requests
-- ------------------------------------------------------------

-- Cualquiera puede leer peticiones de una fiesta activa (o el DJ dueño, siempre).
drop policy if exists "public can read requests of active events" on public.requests;
create policy "public can read requests of active events"
  on public.requests for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = requests.event_id
        and (e.status = 'active' or e.dj_user_id = auth.uid())
    )
  );

-- La creación/voto de peticiones pasa SIEMPRE por la función
-- create_or_support_request (security definer), así que no se
-- permite INSERT directo desde el cliente.
drop policy if exists "no direct inserts on requests" on public.requests;

-- Solo el DJ dueño de la fiesta puede cambiar el estado (reproducir/rechazar).
drop policy if exists "dj can update own requests" on public.requests;
create policy "dj can update own requests"
  on public.requests for update
  to authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = requests.event_id and e.dj_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.events e
      where e.id = requests.event_id and e.dj_user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- votes
-- ------------------------------------------------------------

-- Los votos solo se leen para comprobar si el dispositivo ya votó;
-- se permite lectura pública dentro de fiestas activas.
drop policy if exists "public can read votes of active events" on public.votes;
create policy "public can read votes of active events"
  on public.votes for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.requests r
      join public.events e on e.id = r.event_id
      where r.id = votes.request_id
        and (e.status = 'active' or e.dj_user_id = auth.uid())
    )
  );

-- Los INSERT de votos pasan siempre por create_or_support_request
-- (security definer). No se permite INSERT directo desde el cliente.
