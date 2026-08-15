import QRCode from "qrcode";

// Genera un PNG compuesto (QR + textos) listo para descargar/compartir.
export async function generateQrPosterDataUrl(
  url: string,
  eventName: string
): Promise<string> {
  const size = 900;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size + 260;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no soportado");

  // fondo
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // titulo
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("🎧 DJ, ponme esta canción...", canvas.width / 2, 70);

  ctx.fillStyle = "#e879f9";
  ctx.font = "bold 36px sans-serif";
  wrapText(ctx, eventName, canvas.width / 2, 130, canvas.width - 80, 42);

  // QR
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: size - 120,
    margin: 1,
    color: { dark: "#09090b", light: "#ffffff" },
  });
  const qrImg = await loadImage(qrDataUrl);
  const qrSize = size - 120;
  const qrX = (canvas.width - qrSize) / 2;
  const qrY = 190;

  // marco blanco redondeado
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, qrX - 20, qrY - 20, qrSize + 40, qrSize + 40, 24);
  ctx.fill();
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  // pie
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText(
    "Escanea para pedir tu canción",
    canvas.width / 2,
    qrY + qrSize + 70
  );

  return canvas.toDataURL("image/png");
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = word;
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
}
