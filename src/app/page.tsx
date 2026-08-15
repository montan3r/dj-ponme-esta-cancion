"use client";

import Link from "next/link";
import { useDjUser } from "@/hooks/useDjUser";

export default function Home() {
  const { user, loading } = useDjUser();

  return (
    <main className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl mb-5">🎧</p>
      <h1 className="text-3xl font-extrabold text-white leading-tight mb-2">
        DJ, ponme
        <br />
        esta canción...
      </h1>
      <p className="text-zinc-400 mb-10">
        Deja que tu público pida y vote las canciones de la fiesta.
      </p>

      {loading ? null : user ? (
        <Link
          href="/dj"
          className="w-full max-w-xs bg-fuchsia-600 text-white font-extrabold text-lg py-4 rounded-2xl active:scale-95 transition"
        >
          🎛️ MIS FIESTAS
        </Link>
      ) : (
        <div className="w-full max-w-xs flex flex-col gap-3">
          <Link
            href="/dj/login"
            className="bg-fuchsia-600 text-white font-extrabold text-lg py-4 rounded-2xl active:scale-95 transition"
          >
            CREAR FIESTA
          </Link>
          <p className="text-zinc-500 text-xs">
            Para DJs — el público entra escaneando el QR de la fiesta.
          </p>
        </div>
      )}
    </main>
  );
}
