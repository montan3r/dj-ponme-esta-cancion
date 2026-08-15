"use client";

import type { RequestRow } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

export function AlreadyRequestedModal({
  request,
  alreadyVoted,
  onSupport,
  onClose,
  supporting,
}: {
  request: RequestRow;
  alreadyVoted: boolean;
  onSupport: () => void;
  onClose: () => void;
  supporting: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 rounded-3xl p-6 w-full max-w-sm border border-zinc-800"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-amber-400 font-bold text-center mb-4">
          ⚠️ Esta canción ya está pedida
        </p>

        <div className="flex items-center gap-3 bg-zinc-800/70 rounded-xl p-3 mb-5">
          <SongArtwork src={request.artwork_url} alt={request.title} size={64} />
          <div className="min-w-0">
            <p className="font-bold text-white truncate">{request.title}</p>
            <p className="text-zinc-400 text-sm truncate">{request.artist}</p>
            <p className="text-pink-400 text-sm font-semibold mt-1">
              ❤️ {request.votes_count} apoyos
            </p>
          </div>
        </div>

        <button
          onClick={onSupport}
          disabled={alreadyVoted || supporting}
          className="w-full rounded-2xl bg-fuchsia-600 disabled:bg-zinc-700 text-white font-extrabold text-base py-4 active:scale-95 transition"
        >
          {alreadyVoted ? "❤️ APOYADA" : "❤️ APOYAR"}
        </button>

        <button
          onClick={onClose}
          className="w-full text-zinc-400 text-sm font-semibold py-3 mt-1"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
