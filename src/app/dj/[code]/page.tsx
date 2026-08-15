"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DjAuthGuard } from "@/components/dj/DjAuthGuard";
import { useDjUser } from "@/hooks/useDjUser";
import { useRealtimeRequests } from "@/hooks/useRealtimeRequests";
import { DjRequestCard } from "@/components/dj/DjRequestCard";
import { SearchSongModal } from "@/components/dj/SearchSongModal";
import { ConnectionBanner } from "@/components/shared/ConnectionBanner";
import { SongArtwork } from "@/components/shared/SongArtwork";
import { getEventByCode } from "@/lib/supabase/events";
import {
  getHistoryRequests,
  markRequestPlayed,
  markRequestRejected,
} from "@/lib/supabase/requests";
import type { EventRow, RequestRow } from "@/types";

function statusLabel(status: RequestRow["status"]) {
  if (status === "played") return { text: "Reproducida", cls: "bg-emerald-500/20 text-emerald-400" };
  return { text: "Rechazada", cls: "bg-red-500/20 text-red-400" };
}

function DjPartyContent() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { user } = useDjUser();
  const [event, setEvent] = useState<EventRow | null>(null);
  const [notOwner, setNotOwner] = useState(false);
  const [tab, setTab] = useState<"active" | "history">("active");
  const [history, setHistory] = useState<RequestRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [searchRequest, setSearchRequest] = useState<RequestRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { requests, loading, connectionState } = useRealtimeRequests(
    event?.id ?? null
  );

  useEffect(() => {
    getEventByCode(params.code).then((ev) => {
      if (!ev) {
        router.replace("/dj");
        return;
      }
      if (user && ev.dj_user_id !== user.id) {
        setNotOwner(true);
        return;
      }
      setEvent(ev);
    });
  }, [params.code, user, router]);

  useEffect(() => {
    if (tab === "history" && event) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia el spinner de historial al cambiar de pestaña
      setHistoryLoading(true);
      getHistoryRequests(event.id)
        .then(setHistory)
        .finally(() => setHistoryLoading(false));
    }
  }, [tab, event]);

  async function handlePlay(id: string) {
    setBusyId(id);
    try {
      await markRequestPlayed(id);
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    setBusyId(id);
    try {
      await markRequestRejected(id);
    } finally {
      setBusyId(null);
    }
  }

  if (notOwner) {
    return (
      <main className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-white font-bold mb-4">
          No tienes acceso a esta fiesta.
        </p>
        <Link href="/dj" className="text-fuchsia-400 font-semibold">
          Volver a mis fiestas
        </Link>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-dvh bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Cargando...</p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-zinc-950 px-5 pt-8 pb-10">
      <ConnectionBanner state={connectionState} />

      <header className="flex items-center justify-between mb-2">
        <Link href="/dj" className="text-zinc-500 text-sm font-semibold">
          ← Fiestas
        </Link>
        <Link
          href={`/dj/${event.code}/share`}
          className="text-fuchsia-400 text-sm font-bold"
        >
          📤 Compartir
        </Link>
      </header>

      <h1 className="text-xl font-extrabold text-white mb-1">{event.name}</h1>
      <p className="text-zinc-500 text-sm mb-6">Código: {event.code}</p>

      <div className="flex gap-2 mb-5 bg-zinc-900 p-1 rounded-2xl">
        <button
          onClick={() => setTab("active")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition ${
            tab === "active" ? "bg-fuchsia-600 text-white" : "text-zinc-400"
          }`}
        >
          🎛️ Peticiones
        </button>
        <button
          onClick={() => setTab("history")}
          className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition ${
            tab === "history" ? "bg-fuchsia-600 text-white" : "text-zinc-400"
          }`}
        >
          📜 Historial
        </button>
      </div>

      {tab === "active" ? (
        loading ? (
          <p className="text-zinc-500 text-sm text-center py-8">Cargando...</p>
        ) : requests.length === 0 ? (
          <p className="text-zinc-500 text-sm text-center py-8">
            Todavía no hay peticiones activas.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r, i) => (
              <li key={r.id}>
                <DjRequestCard
                  request={r}
                  position={i}
                  busy={busyId === r.id}
                  onPlay={() => handlePlay(r.id)}
                  onReject={() => handleReject(r.id)}
                  onSearch={() => setSearchRequest(r)}
                />
              </li>
            ))}
          </ul>
        )
      ) : historyLoading ? (
        <p className="text-zinc-500 text-sm text-center py-8">Cargando...</p>
      ) : history.length === 0 ? (
        <p className="text-zinc-500 text-sm text-center py-8">
          Aún no hay historial.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {history.map((r) => {
            const label = statusLabel(r.status);
            return (
              <li
                key={r.id}
                className="flex items-center gap-3 bg-zinc-800/70 rounded-xl p-3"
              >
                <SongArtwork src={r.artwork_url} alt={r.title} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">
                    {r.title}
                  </p>
                  <p className="text-zinc-400 text-sm truncate">{r.artist}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">
                    ❤️ {r.votes_count} apoyos
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${label.cls}`}
                >
                  {label.text}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {searchRequest && (
        <SearchSongModal
          request={searchRequest}
          onClose={() => setSearchRequest(null)}
        />
      )}
    </main>
  );
}

export default function DjPartyPage() {
  return (
    <DjAuthGuard>
      <DjPartyContent />
    </DjAuthGuard>
  );
}
