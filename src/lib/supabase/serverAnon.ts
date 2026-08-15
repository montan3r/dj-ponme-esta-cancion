import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Cliente anónimo simple para Server Components (solo lectura pública,
// RLS sigue aplicando). No maneja sesión/cookies porque el público no
// se autentica nunca.
export function createServerAnonClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
