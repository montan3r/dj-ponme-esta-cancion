"use client";

import { useEffect, useMemo, useState } from "react";
import { useRealtimeRequests } from "@/hooks/useRealtimeRequests";
import { SongSearch } from "@/components/party/SongSearch";
import { RequestList } from "@/components/party/RequestList";
import { AlreadyRequestedModal } from "@/components/party/AlreadyRequestedModal";
import { ConnectionBanner } from "@/components/shared/ConnectionBanner";
import { getAnonymousId } from "@/lib/utils/anonymousId";
import { getVotedRequestIds, markVoted } from "@/lib/utils/votedTracker";
import { createOrSupportRequest } from "@/lib/supabase/requests";
import type { EventRow, RequestRow, SongResult } from "@/types";

export function PartyClient({ event }: { event: EventRow }) {
  const { requests, loading, connectionState } = useRealtimeRequests(event.id);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [modalRequest, setModalRequest] = useState<RequestRow | null>(null);
  const [supportingId, setSupportingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage solo existe en cliente
    setVotedIds(getVotedRequestIds());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const existingSongIds = useMemo(
    () => new Set(requests.map((r) => r.external_song_id)),
    [requests]
  );

  async function handleSupport(request: RequestRow) {
    if (votedIds.has(request.id) || supportingId) return;
    setSupportingId(request.id);
    try {
      const anonId = getAnonymousId();
      await createOrSupportRequest(
        event.id,
        {
          externalId: request.external_song_id,
          title: request.title,
          artist: request.artist,
          artworkUrl: request.artwork_url,
        },
        anonId
      );
      markVoted(request.id);
      setVotedIds((prev) => new Set(prev).add(request.id));
      setToast("❤️ ¡Apoyo registrado!");
    } catch {
      setToast("No se pudo registrar el apoyo. Inténtalo de nuevo.");
    } finally {
      setSupportingId(null);
    }
  }

  async function handlePick(song: SongResult) {
    const existing = requests.find(
      (r) => r.external_song_id === song.externalId
    );
    if (existing) {
      setModalRequest(existing);
      return;
    }

    setSupportingId(song.externalId);
    try {
      const anonId = getAnonymousId();
      const result = await createOrSupportRequest(event.id, song, anonId);
      markVoted(result.requestId);
      setVotedIds((prev) => new Set(prev).add(result.requestId));
      setToast(
        result.wasCreated ? "🎵 ¡Canción pedida!" : "❤️ ¡Apoyo registrado!"
      );
    } catch {
      setToast("No se pudo pedir la canción. Inténtalo de nuevo.");
    } finally {
      setSupportingId(null);
    }
  }

  // Canción escrita a mano por el usuario porque no aparecía en el
  // buscador (remix, versión rara, nombre distinto...). Se le da un
  // identificador siempre único, así que nunca colisiona con una
  // petición existente: siempre crea una nueva.
  async function handleManualRequest(title: string, artist: string) {
    const song: SongResult = {
      externalId: `manual:${crypto.randomUUID()}`,
      title,
      artist: artist || "Artista no especificado",
      artworkUrl: null,
    };

    setSupportingId(song.externalId);
    try {
      const anonId = getAnonymousId();
      const result = await createOrSupportRequest(event.id, song, anonId);
      markVoted(result.requestId);
      setVotedIds((prev) => new Set(prev).add(result.requestId));
      setToast("🎤 ¡Canción pedida!");
    } catch {
      setToast("No se pudo pedir la canción. Inténtalo de nuevo.");
    } finally {
      setSupportingId(null);
    }
  }

  return (
    <main className="min-h-dvh bg-zinc-950 pb-10">
      <ConnectionBanner state={connectionState} />

      <header className="px-5 pt-8 pb-4 text-center">
        <h1 className="text-2xl font-extrabold text-white">
          🎧 DJ, ponme esta canción...
        </h1>
        <p className="text-fuchsia-400 font-semibold mt-1">{event.name}</p>
      </header>

      <section className="px-5">
        <p className="text-zinc-300 font-semibold mb-3 px-1">
          ¿Qué canción quieres escuchar?
        </p>
        <SongSearch
          onPick={handlePick}
          onManualRequest={handleManualRequest}
          existingSongIds={existingSongIds}
        />
      </section>

      <section className="px-5 mt-8">
        {loading ? (
          <p className="text-zinc-500 text-sm text-center py-8">Cargando...</p>
        ) : (
          <RequestList
            requests={requests}
            votedIds={votedIds}
            onSupport={handleSupport}
            supportingId={supportingId}
          />
        )}
      </section>

      {modalRequest && (
        <AlreadyRequestedModal
          request={
            requests.find((r) => r.id === modalRequest.id) || modalRequest
          }
          alreadyVoted={votedIds.has(modalRequest.id)}
          supporting={supportingId === modalRequest.id}
          onSupport={() => handleSupport(modalRequest)}
          onClose={() => setModalRequest(null)}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 inset-x-0 flex justify-center px-4 z-50">
          <div className="bg-white text-black text-sm font-semibold px-4 py-2.5 rounded-full shadow-xl">
            {toast}
          </div>
        </div>
      )}
    </main>
  );
}
