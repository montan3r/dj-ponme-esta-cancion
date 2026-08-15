import { itunesProvider } from "./itunesProvider";
import type { MusicSearchProvider } from "./types";

// Fábrica sencilla: si en el futuro se añade otro proveedor
// (Spotify API, etc.) basta con registrarlo aquí y cambiar la
// variable de entorno NEXT_PUBLIC_MUSIC_PROVIDER.
export function getMusicProvider(): MusicSearchProvider {
  const provider = process.env.NEXT_PUBLIC_MUSIC_PROVIDER || "itunes";
  switch (provider) {
    case "itunes":
    default:
      return itunesProvider;
  }
}

export type { MusicSearchProvider } from "./types";
