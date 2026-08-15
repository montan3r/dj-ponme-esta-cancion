const STORAGE_KEY = "dj_anon_id";

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Identificador anónimo persistente por navegador/dispositivo.
// Se usa para limitar un voto por persona en el backend
// (restricción UNIQUE request_id + anonymous_user_id).
export function getAnonymousId(): string {
  if (typeof window === "undefined") return "";

  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;

    const fresh = generateId();
    window.localStorage.setItem(STORAGE_KEY, fresh);
    return fresh;
  } catch {
    // localStorage no disponible (modo privado estricto, etc.)
    return generateId();
  }
}
