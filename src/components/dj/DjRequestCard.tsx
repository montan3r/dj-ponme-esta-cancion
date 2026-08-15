"use client";

import type { RequestRow } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

const MEDALS = ["🔥 #1", "🥈 #2", "🥉 #3"];

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DjRequestCard({
  request,
  position,
  onPlay,
  onReject,
  onSearch,
  busy,
}: {
  request: RequestRow;
  position: number;
  onPlay: () => void;
  onReject: () => void;
  onSearch: () => void;
  busy: boolean;
}) {
  return (
    <div className="bg-zinc-800/70 rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <span className="w-14 shrink-0 text-sm font-extrabold text-fuchsia-400">
          {MEDALS[position] || `#${position + 1}`}
        </span>
        <SongArtwork src={request.artwork_url} alt={request.title} size={56} />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white truncate">{request.title}</p>
          <p className="text-zinc-400 text-sm truncate">{request.artist}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 px-1">
        <span className="text-pink-400 font-bold text-sm">
          ❤️ {request.votes_count} apoyos
        </span>
        <span className="text-zinc-500 text-xs">
          {timeLabel(request.created_at)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-3">
        <button
          onClick={onSearch}
          disabled={busy}
          className="bg-zinc-700 text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition"
        >
          🔎 Buscar
        </button>
        <button
          onClick={onReject}
          disabled={busy}
          className="bg-red-600/80 text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition"
        >
          ❌ Rechazar
        </button>
        <button
          onClick={onPlay}
          disabled={busy}
          className="bg-emerald-600 text-white text-xs font-bold py-3 rounded-xl active:scale-95 transition"
        >
          ✅ Reproducida
        </button>
      </div>
    </div>
  );
}
