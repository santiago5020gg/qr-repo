import QRCode from "qrcode";

import { normalizeBrandColor } from "@/lib/brandTheme";

function getAppUrl(appUrl = process.env.NEXT_PUBLIC_APP_URL) {
  return (appUrl ?? "http://localhost:3000").replace(/\/+$/, "");
}

export function buildBusinessRegistrationUrl(token: string, appUrl?: string) {
  return `${getAppUrl(appUrl)}/unirme/${encodeURIComponent(token)}`;
}

export function buildMembershipQrUrl(token: string, appUrl?: string) {
  return `${getAppUrl(appUrl)}/panel/escanear?token=${encodeURIComponent(token)}`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export async function createQrPngDataUrl(
  value: string,
  logoUrl?: string | null,
  foregroundColor?: string | null,
) {
  const qrColor = normalizeBrandColor(foregroundColor);
  const qrDataUrl = await QRCode.toDataURL(value, {
    color: {
      dark: qrColor,
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "H",
    margin: 2,
    width: 720,
  });

  if (!logoUrl || typeof document === "undefined") return qrDataUrl;

  try {
    const [qrImage, logoImage] = await Promise.all([
      loadImage(qrDataUrl),
      loadImage(logoUrl),
    ]);
    const canvas = document.createElement("canvas");
    canvas.height = 720;
    canvas.width = 720;
    const context = canvas.getContext("2d");
    if (!context) return qrDataUrl;
    context.drawImage(qrImage, 0, 0, 720, 720);
    context.fillStyle = "#ffffff";
    context.fillRect(290, 290, 140, 140);
    context.drawImage(logoImage, 300, 300, 120, 120);
    return canvas.toDataURL("image/png");
  } catch {
    return qrDataUrl;
  }
}
