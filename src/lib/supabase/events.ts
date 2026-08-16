import { createClient } from "./client";
import type { EventRow } from "@/types";

export async function createEvent(name: string): Promise<EventRow> {
  const supabase = createClient();

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Debes iniciar sesión como DJ para crear una fiesta");
  }

  const { data: codeData, error: codeError } = await supabase.rpc(
    "generate_event_code"
  );
  if (codeError || !codeData) {
    throw new Error("No se pudo generar el código de la fiesta");
  }

  const { data, error } = await supabase
    .from("events")
    .insert({
      name: name.trim(),
      code: codeData as string,
      dj_user_id: userData.user.id,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "No se pudo crear la fiesta");
  }

  return data as EventRow;
}

export async function getEventByCode(code: string): Promise<EventRow | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("code", code.toUpperCase())
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as EventRow | null;
}

export async function getMyEvents(): Promise<EventRow[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as EventRow[]) || [];
}

export async function deleteEvent(eventId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("events").delete().eq("id", eventId);
  if (error) throw new Error(error.message);
}
