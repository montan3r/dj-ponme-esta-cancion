"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDjUser } from "@/hooks/useDjUser";

export function DjAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useDjUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/dj/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="min-h-dvh bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Cargando...</p>
      </main>
    );
  }

  return <>{children}</>;
}
