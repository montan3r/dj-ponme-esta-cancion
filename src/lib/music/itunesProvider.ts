import type { SongResult } from "@/types";
import type { MusicSearchProvider } from "./types";

// Proveedor por defecto para el MVP: iTunes Search API.
// Es público, gratuito, no requiere API key y es legal para
// mostrar metadatos (título, artista, portada) de canciones.
// https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/
export const itunesProvider: MusicSearchProvider = {
  async search(query: string): Promise<SongResult[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const url = new URL("https://itunes.apple.com/search");
    url.searchParams.set("term", trimmed);
    url.searchParams.set("media", "music");
    url.searchParams.set("entity", "song");
    url.searchParams.set("limit", "15");

    const res = await fetch(url.toString());
    if (!res.ok) {
      throw new Error("No se pudo buscar canciones ahora mismo");
    }
    const data = await res.json();

    type ITunesResult = {
      trackId: number;
      trackName: string;
      artistName: string;
      artworkUrl100?: string;
    };

    return (data.results as ITunesResult[])
      .filter((r) => r.trackId && r.trackName && r.artistName)
      .map((r) => ({
        externalId: String(r.trackId),
        title: r.trackName,
        artist: r.artistName,
        // pedir una portada de mayor resolución que la 100x100 por defecto
        artworkUrl: r.artworkUrl100
          ? r.artworkUrl100.replace("100x100", "300x300")
          : null,
      }));
  },
};
