"use client";

import { ExtractedColors } from "@/types";

export async function extractColorsFromImage(
  imageUrl: string
): Promise<ExtractedColors> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 80;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(defaultColors());

      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      const buckets: Record<string, { r: number; g: number; b: number; count: number }> = {};
      for (let i = 0; i < data.length; i += 4) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const a = data[i + 3];
        if (a < 128) continue;

        const key = `${r},${g},${b}`;
        if (!buckets[key]) buckets[key] = { r, g, b, count: 0 };
        buckets[key].count++;
      }

      const sorted = Object.values(buckets).sort((a, b) => b.count - a.count);
      if (sorted.length === 0) return resolve(defaultColors());

      const primary = sorted[0];
      const accent = sorted.find((c) => {
        const brightness = (c.r * 299 + c.g * 587 + c.b * 114) / 1000;
        return (
          brightness > 40 &&
          brightness < 220 &&
          (Math.abs(c.r - primary.r) > 30 ||
           Math.abs(c.g - primary.g) > 30 ||
           Math.abs(c.b - primary.b) > 30)
        );
      }) || sorted[1] || primary;

      const bgColor = toHex(primary.r, primary.g, primary.b);
      const brightness = (primary.r * 299 + primary.g * 587 + primary.b * 114) / 1000;
      const textColor = brightness > 128 ? "#0f172a" : "#f8fafc";
      const accentColor = toHex(accent.r, accent.g, accent.b);

      resolve({ background: bgColor, text: textColor, accent: accentColor });
    };
    img.onerror = () => resolve(defaultColors());
    img.src = imageUrl;
  });
}

export async function extractColorsFromWebsite(
  websiteUrl: string
): Promise<ExtractedColors> {
  try {
    let url = websiteUrl.trim();
    if (!url.startsWith("http")) url = "https://" + url;
    const parsed = new URL(url);
    const domain = parsed.hostname;
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    return await extractColorsFromImage(faviconUrl);
  } catch {
    return defaultColors();
  }
}

function toHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.min(255, v).toString(16).padStart(2, "0"))
      .join("")
  );
}

function defaultColors(): ExtractedColors {
  return { background: "#0f172a", text: "#f8fafc", accent: "#6366f1" };
}
