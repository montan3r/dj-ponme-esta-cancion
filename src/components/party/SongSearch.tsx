"use client";

import { useEffect, useRef, useState } from "react";
import { getMusicProvider } from "@/lib/music";
import type { SongResult } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

export function SongSearch({
  onPick,
  existingSongIds,
}: {
  onPick: (song: SongResult) => void;
  existingSongIds: Set<string>;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SongResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- limpiar resultados al vaciar el buscador
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const provider = getMusicProvider();
        const songs = await provider.search(query);
        setResults(songs);
        setError(null);
      } catch {
        setError("No se pudo buscar. Comprueba tu conexión.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return (
    <div className="w-full">
      <div className="relative">
        <input
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔎 Buscar canción, artista..."
          className="w-full rounded-2xl bg-zinc-800 text-white placeholder-zinc-400 text-base px-5 py-4 outline-none ring-2 ring-transparent focus:ring-fuchsia-500 transition"
          autoComplete="off"
        />
      </div>

      {loading && (
        <p className="text-zinc-400 text-sm mt-3 px-1">Buscando...</p>
      )}
      {error && <p className="text-red-400 text-sm mt-3 px-1">{error}</p>}

      {!loading && results.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {results.map((song) => {
            const already = existingSongIds.has(song.externalId);
            return (
              <li
                key={song.externalId}
                className="flex items-center gap-3 bg-zinc-800/70 rounded-xl p-3"
              >
                <SongArtwork src={song.artworkUrl} alt={song.title} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">
                    {song.title}
                  </p>
                  <p className="text-zinc-400 text-sm truncate">
                    {song.artist}
                  </p>
                </div>
                <button
                  onClick={() => onPick(song)}
                  className={`shrink-0 font-bold text-sm px-4 py-2.5 rounded-full active:scale-95 transition ${
                    already
                      ? "bg-zinc-700 text-zinc-200"
                      : "bg-fuchsia-600 text-white"
                  }`}
                >
                  {already ? "❤️ Ver" : "🎵 PEDIR"}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && !error && query.trim() && results.length === 0 && (
        <p className="text-zinc-400 text-sm mt-3 px-1">
          No se encontraron canciones.
        </p>
      )}
    </div>
  );
}
