import type { SongResult } from "@/types";

export interface MusicSearchProvider {
  search(query: string): Promise<SongResult[]>;
}
