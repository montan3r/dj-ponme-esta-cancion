"use client";

import { useEffect, useRef, useState } from "react";
import { getMusicProvider } from "@/lib/music";
import type { SongResult } from "@/types";
import { SongArtwork } from "@/components/shared/SongArtwork";

export function SongSearch({
  onPick,
  onManualRequest,
  existingSongIds,
}: {
  onPick: (song: SongResult) => void;
  onManualRequest: (title: string, artist: string) => void;
  existingSongIds: Set<string>;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SongResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualArtist, setManualArtist] = useState("");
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

  function resetSearch() {
    setQuery("");
    setResults([]);
    setError(null);
  }

  function handlePick(song: SongResult) {
    onPick(song);
    // Vuelve la búsqueda a cero automáticamente tras pedir/ver la canción.
    resetSearch();
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualTitle.trim()) return;
    onManualRequest(manualTitle.trim(), manualArtist.trim());
    setManualTitle("");
    setManualArtist("");
    setShowManualForm(false);
    resetSearch();
  }

  return (
    <div className="w-full">
      <div className="relative">
        <input
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔎 Buscar canción, artista..."
          className="w-full rounded-2xl bg-zinc-800 text-white placeholder-zinc-400 text-base px-5 py-4 pr-12 outline-none ring-2 ring-transparent focus:ring-fuchsia-500 transition"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={resetSearch}
            aria-label="Vaciar búsqueda"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-zinc-700 text-zinc-300 active:scale-90 transition"
          >
            ✕
          </button>
        )}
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
                  onClick={() => handlePick(song)}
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

      {!showManualForm ? (
        <button
          type="button"
          onClick={() => setShowManualForm(true)}
          className="w-full text-center text-fuchsia-400 text-sm font-semibold mt-4 py-2"
        >
          🎤 ¿No la encuentras? Escríbela tú mismo
        </button>
      ) : (
        <form
          onSubmit={handleManualSubmit}
          className="mt-4 bg-zinc-800/70 rounded-2xl p-4"
        >
          <p className="text-zinc-300 text-sm font-semibold mb-3">
            Pide una canción que no aparece en el buscador (remix, versión,
            nombre distinto...)
          </p>
          <input
            autoFocus
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Título de la canción"
            className="w-full rounded-xl bg-zinc-900 text-white placeholder-zinc-500 px-4 py-3 outline-none focus:ring-2 ring-fuchsia-500 mb-2"
          />
          <input
            value={manualArtist}
            onChange={(e) => setManualArtist(e.target.value)}
            placeholder="Artista (opcional)"
            className="w-full rounded-xl bg-zinc-900 text-white placeholder-zinc-500 px-4 py-3 outline-none focus:ring-2 ring-fuchsia-500 mb-3"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setShowManualForm(false);
                setManualTitle("");
                setManualArtist("");
              }}
              className="flex-1 text-zinc-400 text-sm font-semibold py-3"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!manualTitle.trim()}
              className="flex-1 bg-fuchsia-600 disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl active:scale-95 transition"
            >
              🎵 Pedirla
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
