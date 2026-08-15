"use client";

export function ConnectionBanner({
  state,
}: {
  state: "connected" | "connecting" | "disconnected";
}) {
  if (state === "connected") return null;

  return (
    <div className="fixed top-0 inset-x-0 z-50 flex justify-center pt-2 pointer-events-none">
      <div className="bg-amber-500/90 text-black text-xs font-semibold px-3 py-1 rounded-full shadow-lg backdrop-blur animate-pulse">
        🔄 Reconectando...
      </div>
    </div>
  );
}
