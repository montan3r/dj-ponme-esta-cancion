-- ============================================================
-- Permite al DJ borrar sus propias fiestas.
-- Al borrar el evento, se borran en cascada sus peticiones y
-- votos asociados (ya definido con ON DELETE CASCADE en 0001).
-- ============================================================

drop policy if exists "dj can delete own events" on public.events;
create policy "dj can delete own events"
  on public.events for delete
  to authenticated
  using (dj_user_id = auth.uid());
