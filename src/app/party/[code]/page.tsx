import { notFound } from "next/navigation";
import { createServerAnonClient } from "@/lib/supabase/serverAnon";
import { PartyClient } from "./PartyClient";
import type { EventRow } from "@/types";

export default async function PartyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = createServerAnonClient();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("code", code.toUpperCase())
    .maybeSingle();

  if (!event) notFound();

  return <PartyClient event={event as EventRow} />;
}
