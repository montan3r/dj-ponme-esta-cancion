"use client";

import type { RequestRow } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

export function SearchSongModal({
  request,
  onClose,
}: {
  request: RequestRow;
  onClose: () => void;
}) {
  const query = encodeURIComponent(`${request.title} ${request.artist}`);
  const spotifyUrl = `https://open.spotify.com/search/${query}`;
  const youtubeUrl = `https://www.youtube.com/results?search_query=${query}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 rounded-3xl p-6 w-full max-w-sm border border-zinc-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-6">
          <SongArtwork src={request.artwork_url} alt={request.title} size={56} />
          <div className="min-w-0">
            <p className="font-bold text-white truncate">{request.title}</p>
            <p className="text-zinc-400 text-sm truncate">{request.artist}</p>
          </div>
        </div>

        <a
          href={spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full bg-emerald-600 text-white font-extrabold py-4 rounded-2xl active:scale-95 transition mb-3"
        >
          Abrir en Spotify
        </a>
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full bg-red-600 text-white font-extrabold py-4 rounded-2xl active:scale-95 transition"
        >
          Buscar en YouTube
        </a>

        <button
          onClick={onClose}
          className="w-full text-zinc-400 text-sm font-semibold py-3 mt-3"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
