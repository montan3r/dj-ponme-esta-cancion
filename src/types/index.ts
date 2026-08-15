export type RequestStatus = "active" | "played" | "rejected";
export type EventStatus = "active" | "closed";

export interface EventRow {
  id: string;
  name: string;
  code: string;
  dj_user_id: string;
  status: EventStatus;
  created_at: string;
}

export interface RequestRow {
  id: string;
  event_id: string;
  external_song_id: string;
  title: string;
  artist: string;
  artwork_url: string | null;
  status: RequestStatus;
  votes_count: number;
  created_at: string;
  played_at: string | null;
  rejected_at: string | null;
}

export interface VoteRow {
  id: string;
  request_id: string;
  anonymous_user_id: string;
  created_at: string;
}

export interface SongResult {
  externalId: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}
