"use client";

import { useEffect } from "react";

// Registro del service worker para permitir instalación como PWA.
// La app funciona perfectamente sin esto (uso normal en navegador);
// solo habilita "Añadir a pantalla de inicio".
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // silencioso: la PWA es opcional, no debe romper la app
    });
  }, []);

  return null;
}
