const STORAGE_KEY = "dj_voted_requests";

// Cache local únicamente para UX instantánea (mostrar "APOYADA" sin
// esperar respuesta del servidor). La protección real contra doble
// voto vive en la base de datos (UNIQUE request_id+anonymous_user_id).
export function getVotedRequestIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function markVoted(requestId: string) {
  if (typeof window === "undefined") return;
  try {
    const ids = getVotedRequestIds();
    ids.add(requestId);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignorar
  }
}
