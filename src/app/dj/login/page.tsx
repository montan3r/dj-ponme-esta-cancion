"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useDjUser } from "@/hooks/useDjUser";

export default function DjLoginPage() {
  const router = useRouter();
  const { user, loading } = useDjUser();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace("/dj");
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const supabase = createClient();

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.replace("/dj");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setInfo(
          "Cuenta creada. Si tu proyecto requiere confirmación por email, revisa tu bandeja de entrada."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo salió mal");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-dvh bg-zinc-950 flex flex-col justify-center px-6">
      <div className="w-full max-w-xs mx-auto">
        <p className="text-4xl text-center mb-3">🎧</p>
        <h1 className="text-xl font-extrabold text-white text-center mb-8">
          {mode === "login" ? "Acceso DJ" : "Crear cuenta de DJ"}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-2xl bg-zinc-800 text-white placeholder-zinc-500 px-5 py-4 outline-none focus:ring-2 ring-fuchsia-500"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-2xl bg-zinc-800 text-white placeholder-zinc-500 px-5 py-4 outline-none focus:ring-2 ring-fuchsia-500"
          />

          {error && <p className="text-red-400 text-sm px-1">{error}</p>}
          {info && <p className="text-emerald-400 text-sm px-1">{info}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 bg-fuchsia-600 disabled:opacity-60 text-white font-extrabold text-base py-4 rounded-2xl active:scale-95 transition"
          >
            {busy
              ? "Espera..."
              : mode === "login"
                ? "ENTRAR"
                : "CREAR CUENTA"}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError(null);
            setInfo(null);
          }}
          className="w-full text-zinc-400 text-sm font-semibold py-4 mt-1"
        >
          {mode === "login"
            ? "¿Nuevo DJ? Crear cuenta"
            : "¿Ya tienes cuenta? Entrar"}
        </button>
      </div>
    </main>
  );
}
