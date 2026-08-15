"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getActiveRequests } from "@/lib/supabase/requests";
import type { RequestRow } from "@/types";

type ConnectionState = "connected" | "connecting" | "disconnected";

// Suscripción en tiempo real a las peticiones activas de una fiesta.
// - Vuelve a sincronizar automáticamente si se pierde la conexión.
// - Ordena localmente por apoyos y luego por antigüedad, igual que
//   la consulta del backend, para que el orden se sienta instantáneo.
export function useRealtimeRequests(eventId: string | null) {
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");
  const supabase = useRef(createClient());

  const sortRequests = (rows: RequestRow[]) =>
    [...rows].sort((a, b) => {
      if (b.votes_count !== a.votes_count) return b.votes_count - a.votes_count;
      return (
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    });

  const resync = useCallback(async () => {
    if (!eventId) return;
    try {
      const rows = await getActiveRequests(eventId);
      setRequests(sortRequests(rows));
    } catch {
      // se reintentará en el próximo evento realtime o polling de respaldo
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (!eventId) return;

    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset de loading al cambiar de fiesta
    setLoading(true);
    resync();

    const client = supabase.current;
    const channel = client
      .channel(`requests-event-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "requests",
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          if (!active) return;
          resync();
        }
      )
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") setConnectionState("connected");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT")
          setConnectionState("disconnected");
        else if (status === "CLOSED") setConnectionState("disconnected");
      });

    // Respaldo: si el navegador vuelve a tener foco/conexión tras un
    // corte, forzamos una resincronización aunque el socket tarde.
    const handleOnline = () => {
      setConnectionState("connecting");
      resync();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") resync();
    };
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleVisibility);

    // Polling de respaldo ligero cada 15s por si el realtime falla
    // silenciosamente en alguna red móvil.
    const pollId = window.setInterval(resync, 15000);

    return () => {
      active = false;
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearInterval(pollId);
      client.removeChannel(channel);
    };
  }, [eventId, resync]);

  return { requests, loading, connectionState, refresh: resync };
}
