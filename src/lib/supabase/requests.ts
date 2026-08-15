import { createClient } from "./client";
import type { RequestRow, SongResult } from "@/types";

export async function getActiveRequests(eventId: string): Promise<RequestRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("event_id", eventId)
    .eq("status", "active")
    .order("votes_count", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as RequestRow[]) || [];
}

export async function getHistoryRequests(eventId: string): Promise<RequestRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("event_id", eventId)
    .neq("status", "active")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as RequestRow[]) || [];
}

export interface CreateOrSupportResult {
  requestId: string;
  wasCreated: boolean;
  votesCount: number;
}

// Crea la petición si no existe, o registra el apoyo si ya existe.
// Toda la lógica anti-duplicados/anti-doble-voto vive en la función
// SQL create_or_support_request (ver migración 0001).
export async function createOrSupportRequest(
  eventId: string,
  song: SongResult,
  anonymousUserId: string
): Promise<CreateOrSupportResult> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("create_or_support_request", {
    p_event_id: eventId,
    p_external_song_id: song.externalId,
    p_title: song.title,
    p_artist: song.artist,
    p_artwork_url: song.artworkUrl,
    p_anonymous_user_id: anonymousUserId,
  });

  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  return {
    requestId: row.request_id,
    wasCreated: row.was_created,
    votesCount: row.votes_count,
  };
}

export async function markRequestPlayed(requestId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("requests")
    .update({ status: "played", played_at: new Date().toISOString() })
    .eq("id", requestId);
  if (error) throw new Error(error.message);
}

export async function markRequestRejected(requestId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("requests")
    .update({ status: "rejected", rejected_at: new Date().toISOString() })
    .eq("id", requestId);
  if (error) throw new Error(error.message);
}

export async function hasUserVoted(
  requestId: string,
  anonymousUserId: string
): Promise<boolean> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("votes")
    .select("id")
    .eq("request_id", requestId)
    .eq("anonymous_user_id", anonymousUserId)
    .maybeSingle();
  if (error) return false;
  return !!data;
}
