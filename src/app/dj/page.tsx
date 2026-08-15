"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DjAuthGuard } from "@/components/dj/DjAuthGuard";
import { createClient } from "@/lib/supabase/client";
import { createEvent, getMyEvents } from "@/lib/supabase/events";
import type { EventRow } from "@/types";

function DjHomeContent() {
  const router = useRouter();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyEvents()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const event = await createEvent(name);
      router.push(`/dj/${event.code}/share`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear");
      setCreating(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
  }

  return (
    <main className="min-h-dvh bg-zinc-950 px-5 pt-8 pb-10">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-extrabold text-white">🎛️ Mis fiestas</h1>
        <button
          onClick={handleLogout}
          className="text-zinc-500 text-sm font-semibold"
        >
          Salir
        </button>
      </header>

      <button
        onClick={() => setShowCreate(true)}
        className="w-full bg-fuchsia-600 text-white font-extrabold text-lg py-4 rounded-2xl active:scale-95 transition mb-8"
      >
        + CREAR FIESTA
      </button>

      {loading ? (
        <p className="text-zinc-500 text-sm text-center py-8">Cargando...</p>
      ) : events.length === 0 ? (
        <p className="text-zinc-500 text-sm text-center py-8">
          Todavía no has creado ninguna fiesta.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {events.map((ev) => (
            <li key={ev.id}>
              <Link
                href={`/dj/${ev.code}`}
                className="flex items-center justify-between bg-zinc-800/70 rounded-xl p-4"
              >
                <div>
                  <p className="font-bold text-white">{ev.name}</p>
                  <p className="text-zinc-400 text-sm">{ev.code}</p>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    ev.status === "active"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-zinc-700 text-zinc-400"
                  }`}
                >
                  {ev.status === "active" ? "Activa" : "Cerrada"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {showCreate && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
          onClick={() => !creating && setShowCreate(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="bg-zinc-900 rounded-3xl p-6 w-full max-w-sm border border-zinc-800"
          >
            <h2 className="text-white font-extrabold text-lg mb-4">
              Nueva fiesta
            </h2>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cumpleaños Monta"
              className="w-full rounded-2xl bg-zinc-800 text-white placeholder-zinc-500 px-5 py-4 outline-none focus:ring-2 ring-fuchsia-500 mb-2"
            />
            <p className="text-zinc-500 text-xs px-1 mb-4">
              Nombre de la fiesta
            </p>

            {error && (
              <p className="text-red-400 text-sm px-1 mb-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={creating || !name.trim()}
              className="w-full bg-fuchsia-600 disabled:opacity-60 text-white font-extrabold py-4 rounded-2xl active:scale-95 transition"
            >
              {creating ? "Creando..." : "CREAR FIESTA"}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              disabled={creating}
              className="w-full text-zinc-400 text-sm font-semibold py-3 mt-1"
            >
              Cancelar
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

export default function DjHomePage() {
  return (
    <DjAuthGuard>
      <DjHomeContent />
    </DjAuthGuard>
  );
}
