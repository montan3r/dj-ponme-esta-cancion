"use client";

import type { RequestRow } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

const MEDALS = ["🥇", "🥈", "🥉"];

export function RequestList({
  requests,
  votedIds,
  onSupport,
  supportingId,
}: {
  requests: RequestRow[];
  votedIds: Set<string>;
  onSupport: (request: RequestRow) => void;
  supportingId: string | null;
}) {
  if (requests.length === 0) {
    return (
      <p className="text-zinc-400 text-sm text-center py-8">
        Aún no hay canciones pedidas. ¡Sé el primero! 🎧
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-extrabold text-white mb-3 px-1">
        🔥 MÁS PEDIDAS
      </h2>
      <ul className="flex flex-col gap-2">
        {requests.map((r, i) => {
          const voted = votedIds.has(r.id);
          return (
            <li
              key={r.id}
              className="flex items-center gap-3 bg-zinc-800/70 rounded-xl p-3"
            >
              <span className="w-7 text-center font-bold text-zinc-300 shrink-0">
                {MEDALS[i] || `#${i + 1}`}
              </span>
              <SongArtwork src={r.artwork_url} alt={r.title} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{r.title}</p>
                <p className="text-zinc-400 text-sm truncate">{r.artist}</p>
              </div>
              <button
                onClick={() => onSupport(r)}
                disabled={voted || supportingId === r.id}
                className={`shrink-0 font-bold text-sm px-3.5 py-2.5 rounded-full active:scale-95 transition ${
                  voted
                    ? "bg-zinc-700 text-pink-400"
                    : "bg-white/10 text-white"
                }`}
              >
                {voted ? `❤️ ${r.votes_count}` : `🤍 ${r.votes_count}`}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
