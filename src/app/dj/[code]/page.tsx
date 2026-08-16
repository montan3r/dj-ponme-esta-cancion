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
import { getEventByCode, deleteEvent } from "@/lib/supabase/events";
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  async function handleDeleteEvent() {
    if (!event) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteEvent(event.id);
      router.replace("/dj");
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "No se pudo borrar la fiesta"
      );
      setDeleting(false);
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
      <div className="flex items-center justify-between mb-6">
        <p className="text-zinc-500 text-sm">Código: {event.code}</p>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="text-red-400 text-xs font-bold"
        >
          🗑️ Borrar fiesta
        </button>
      </div>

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

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
          onClick={() => !deleting && setShowDeleteConfirm(false)}
        >
          <div
            className="bg-zinc-900 rounded-3xl p-6 w-full max-w-sm border border-zinc-800"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-red-400 font-bold text-center mb-2">
              🗑️ Borrar &quot;{event.name}&quot;
            </p>
            <p className="text-zinc-400 text-sm text-center mb-6">
              Esta acción es irreversible. Se borrarán también todas las
              peticiones, apoyos e historial de esta fiesta.
            </p>

            {deleteError && (
              <p className="text-red-400 text-sm text-center mb-3">
                {deleteError}
              </p>
            )}

            <button
              onClick={handleDeleteEvent}
              disabled={deleting}
              className="w-full rounded-2xl bg-red-600 disabled:opacity-60 text-white font-extrabold text-base py-4 active:scale-95 transition"
            >
              {deleting ? "Borrando..." : "Sí, borrar definitivamente"}
            </button>
            <button
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deleting}
              className="w-full text-zinc-400 text-sm font-semibold py-3 mt-1"
            >
              Cancelar
            </button>
          </div>
        </div>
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
