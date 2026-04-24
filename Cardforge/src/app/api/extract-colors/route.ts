import { NextRequest, NextResponse } from 'next/server'

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function isNearWhite(r: number, g: number, b: number): boolean {
  return r > 220 && g > 220 && b > 220;
}

function isNearBlack(r: number, g: number, b: number): boolean {
  return r < 35 && g < 35 && b < 35;
}

function isGray(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min < 20;
}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.sqrt((r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter required' }, { status: 400 })
  }

  try {
    let domain = url.trim();
    if (!domain.startsWith('http')) domain = 'https://' + domain;
    const parsed = new URL(domain);
    const hostname = parsed.hostname;

    // Fetch favicon from Google S2 service (server-side, no CORS issues)
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
    const faviconRes = await fetch(faviconUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(5000),
    });

    if (!faviconRes.ok) throw new Error('Favicon fetch failed');

    const buffer = await faviconRes.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Simple color bucketing from raw image bytes
    // PNG/ICO pixel sampling - try to read RGBA pixels from raw bytes
    // We'll bucket colors from the byte stream (approximation)
    const buckets: Record<string, { r: number; g: number; b: number; count: number }> = {};

    // Sample bytes in groups of 4 (RGBA-like)
    for (let i = 0; i < bytes.length - 3; i += 4) {
      const r = Math.round(bytes[i] / 32) * 32;
      const g = Math.round(bytes[i + 1] / 32) * 32;
      const b = Math.round(bytes[i + 2] / 32) * 32;
      const a = bytes[i + 3];
      if (a < 128) continue; // skip transparent
      if (isNearWhite(r, g, b) || isNearBlack(r, g, b) || isGray(r, g, b)) continue;
      const key = `${r},${g},${b}`;
      if (!buckets[key]) buckets[key] = { r, g, b, count: 0 };
      buckets[key].count++;
    }

    const sorted = Object.values(buckets).sort((a, b) => b.count - a.count);

    // Also try HTML color extraction as fallback
    let htmlColors: string[] = [];
    try {
      const htmlRes = await fetch(`https://${hostname}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        signal: AbortSignal.timeout(4000),
      });
      if (htmlRes.ok) {
        const html = await htmlRes.text();
        const hexRegex = /#([0-9A-Fa-f]{6})\b/g;
        const counts: Record<string, number> = {};
        let m;
        while ((m = hexRegex.exec(html)) !== null) {
          const hex = '#' + m[1].toUpperCase();
          const r = parseInt(m[1].slice(0,2), 16);
          const g = parseInt(m[1].slice(2,4), 16);
          const b = parseInt(m[1].slice(4,6), 16);
          if (!isNearWhite(r,g,b) && !isNearBlack(r,g,b) && !isGray(r,g,b)) {
            counts[hex] = (counts[hex] || 0) + 1;
          }
        }
        htmlColors = Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([c]) => c);
      }
    } catch { /* ignore HTML fetch errors */ }

    // Build palette: favicon colors first, then HTML colors
    const palette: string[] = [];
    for (const c of sorted.slice(0, 4)) {
      const hex = rgbToHex(c.r, c.g, c.b);
      if (!palette.includes(hex)) palette.push(hex);
    }
    for (const hex of htmlColors) {
      if (palette.length >= 5) break;
      // Check not too similar to existing
      const r2 = parseInt(hex.slice(1,3), 16);
      const g2 = parseInt(hex.slice(3,5), 16);
      const b2 = parseInt(hex.slice(5,7), 16);
      const tooClose = palette.some(p => {
        const r1 = parseInt(p.slice(1,3), 16);
        const g1 = parseInt(p.slice(3,5), 16);
        const b1 = parseInt(p.slice(5,7), 16);
        return colorDistance(r1, g1, b1, r2, g2, b2) < 60;
      });
      if (!tooClose) palette.push(hex);
    }

    if (palette.length === 0) {
      return NextResponse.json({ colors: ['#6366F1', '#F8FAFC', '#0F172A'] });
    }

    // Assign roles: darkest as background, lightest as text, most vivid as accent
    const withLuminance = palette.map(hex => {
      const r = parseInt(hex.slice(1,3), 16);
      const g = parseInt(hex.slice(3,5), 16);
      const b = parseInt(hex.slice(5,7), 16);
      const lum = 0.299*r + 0.587*g + 0.114*b;
      const sat = Math.max(r,g,b) - Math.min(r,g,b);
      return { hex, lum, sat };
    });

    withLuminance.sort((a, b) => a.lum - b.lum);
    const background = withLuminance[0].hex;
    const textBase = withLuminance[withLuminance.length - 1];
    const textColor = textBase.lum > 180 ? textBase.hex : '#F8FAFC';
    const accentCandidates = withLuminance.filter(c => c !== withLuminance[0] && c !== textBase);
    accentCandidates.sort((a, b) => b.sat - a.sat);
    const accent = accentCandidates[0]?.hex || palette[1] || '#6366F1';

    return NextResponse.json({
      colors: palette,
      background,
      text: textColor,
      accent,
    });

  } catch (error) {
    console.error('Color extraction error:', error);
    return NextResponse.json({ colors: ['#6366F1', '#F8FAFC', '#0F172A'], background: '#0F172A', text: '#F8FAFC', accent: '#6366F1' });
  }
}
