"use client";

import { ExtractedColors } from "@/types";

function defaultColors(): ExtractedColors {
  return {
    background: "#0f172a",
    text: "#f8fafc",
    accent: "#6366f1",
  };
}

// Extract colors from an uploaded image (data URL) using canvas - works fine for local files
export async function extractColorsFromImage(
  imageUrl: string
): Promise<ExtractedColors> {
  return new Promise((resolve) => {
    const img = new Image();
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

      const toHex = (c: { r: number; g: number; b: number }) =>
        "#" + [c.r, c.g, c.b].map((x) => x.toString(16).padStart(2, "0")).join("");

      // Find darkest, lightest, most saturated
      const withLum = sorted.map((c) => ({
        ...c,
        lum: 0.299 * c.r + 0.587 * c.g + 0.114 * c.b,
        sat: Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b),
      }));
      withLum.sort((a, b) => a.lum - b.lum);

      const background = toHex(withLum[0]);
      const lightEnd = withLum[withLum.length - 1];
      const text = lightEnd.lum > 180 ? toHex(lightEnd) : "#f8fafc";
      const accentCands = withLum.filter((c) => c !== withLum[0] && c !== lightEnd);
      accentCands.sort((a, b) => b.sat - a.sat);
      const accent = accentCands[0] ? toHex(accentCands[0]) : "#6366f1";

      resolve({ background, text, accent });
    };
    img.onerror = () => resolve(defaultColors());
    img.src = imageUrl;
  });
}

// Extract colors from a website URL by calling our server-side API (avoids CORS)
export async function extractColorsFromWebsite(
  websiteUrl: string
): Promise<ExtractedColors> {
  try {
    let url = websiteUrl.trim();
    if (!url) return defaultColors();
    if (!url.startsWith("http")) url = "https://" + url;

    const apiUrl = `/api/extract-colors?url=${encodeURIComponent(url)}`;
    const res = await fetch(apiUrl);
    if (!res.ok) return defaultColors();

    const data = await res.json();
    if (data.error) return defaultColors();

    return {
      background: data.background || defaultColors().background,
      text: data.text || defaultColors().text,
      accent: data.accent || defaultColors().accent,
    };
  } catch {
    return defaultColors();
  }
}
