import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-dvh bg-zinc-950 flex flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl mb-4">🎧</p>
      <h1 className="text-xl font-extrabold text-white mb-2">
        Fiesta no encontrada
      </h1>
      <p className="text-zinc-400 mb-6">
        Comprueba el enlace o el código de la fiesta.
      </p>
      <Link
        href="/"
        className="bg-fuchsia-600 text-white font-bold px-6 py-3 rounded-full"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
