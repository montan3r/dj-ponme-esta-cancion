"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { DjAuthGuard } from "@/components/dj/DjAuthGuard";
import { getEventByCode } from "@/lib/supabase/events";
import { generateQrPosterDataUrl } from "@/lib/utils/qrImage";
import type { EventRow } from "@/types";

function DjShareContent() {
  const params = useParams<{ code: string }>();
  const [event, setEvent] = useState<EventRow | null>(null);
  const [partyUrl, setPartyUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    getEventByCode(params.code).then(setEvent);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- window solo existe en cliente
    setPartyUrl(`${window.location.origin}/party/${params.code}`);
  }, [params.code]);

  async function handleShare() {
    const text = `🎧 ¡Pide tu canción aquí!\n${partyUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: event?.name, text, url: partyUrl });
      } catch {
        // usuario canceló, ignorar
      }
    } else {
      await handleCopy();
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(partyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignorar
    }
  }

  function handleWhatsapp() {
    const text = encodeURIComponent(`🎧 ¡Pide tu canción aquí!\n${partyUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  async function handleDownload() {
    if (!event) return;
    setDownloading(true);
    try {
      const dataUrl = await generateQrPosterDataUrl(partyUrl, event.name);
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `qr-${event.code}.png`;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  if (!event || !partyUrl) {
    return (
      <main className="min-h-dvh bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Cargando...</p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-zinc-950 px-5 pt-8 pb-10 print:bg-white">
      <header className="flex items-center justify-between mb-6 print:hidden">
        <Link href={`/dj/${event.code}`} className="text-zinc-500 text-sm font-semibold">
          ← Volver
        </Link>
      </header>

      <div id="qr-print-area" className="text-center">
        <h1 className="text-lg font-extrabold text-white print:text-black mb-1">
          🎧 DJ, ponme esta canción...
        </h1>
        <p className="text-fuchsia-400 print:text-black font-bold mb-1">
          {event.name}
        </p>
        <p className="text-zinc-500 print:text-black text-sm mb-6">
          🎧 Escanea para pedir tu canción
        </p>

        <div className="bg-white rounded-3xl p-6 inline-block mx-auto">
          <QRCodeSVG value={partyUrl} size={220} />
        </div>

        <p className="text-zinc-400 print:text-black text-sm mt-4">
          Código: <span className="font-bold">{event.code}</span>
        </p>
        <p className="text-zinc-600 print:text-black text-xs mt-1 break-all">
          {partyUrl}
        </p>
      </div>

      <div className="flex flex-col gap-3 mt-10 print:hidden">
        <button
          onClick={handleWhatsapp}
          className="w-full bg-emerald-600 text-white font-extrabold py-4 rounded-2xl active:scale-95 transition"
        >
          📲 Compartir por WhatsApp
        </button>
        <button
          onClick={handleShare}
          className="w-full bg-fuchsia-600 text-white font-extrabold py-4 rounded-2xl active:scale-95 transition"
        >
          📤 Compartir
        </button>
        <button
          onClick={handleCopy}
          className="w-full bg-zinc-800 text-white font-bold py-4 rounded-2xl active:scale-95 transition"
        >
          {copied ? "✅ Enlace copiado" : "🔗 Copiar enlace"}
        </button>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="w-full bg-zinc-800 text-white font-bold py-4 rounded-2xl active:scale-95 transition"
        >
          {downloading ? "Generando..." : "⬇️ Descargar QR"}
        </button>
        <button
          onClick={handlePrint}
          className="w-full bg-zinc-800 text-white font-bold py-4 rounded-2xl active:scale-95 transition"
        >
          🖨️ Imprimir QR
        </button>
      </div>
    </main>
  );
}

export default function DjSharePage() {
  return (
    <DjAuthGuard>
      <DjShareContent />
    </DjAuthGuard>
  );
}
