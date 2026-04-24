import { NextRequest, NextResponse } from 'next/server'

const FALLBACK = {
  colors: ['#6366F1', '#F8FAFC', '#0F172A'],
  background: '#0F172A',
  text: '#F8FAFC',
  accent: '#6366F1',
}

// ─── Validation ────────────────────────────────────────────────────────────────

/** Guarantee a string is exactly #RRGGBB. Returns null if it can't be fixed. */
function toValidHex(raw: string): string | null {
  const s = raw.trim()
  // Already 6-char? Great.
  const six = s.match(/^#([0-9A-Fa-f]{6})$/)
  if (six) return '#' + six[1].toUpperCase()
  // 3-char shorthand → expand
  const three = s.match(/^#([0-9A-Fa-f]{3})$/)
  if (three) {
    const [a, b, c] = three[1].split('')
    return '#' + (a + a + b + b + c + c).toUpperCase()
  }
  return null
}

// ─── Color math ────────────────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function saturation(r: number, g: number, b: number): number {
  return Math.max(r, g, b) - Math.min(r, g, b)
}

function colorDistance(a: string, b: string): number {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2)
}

function isNearWhite(r: number, g: number, b: number) { return r > 220 && g > 220 && b > 220 }
function isNearBlack(r: number, g: number, b: number) { return r < 35  && g < 35  && b < 35  }
function isGray(r: number, g: number, b: number)      { return Math.max(r,g,b) - Math.min(r,g,b) < 20 }

function isBoring(r: number, g: number, b: number)    {
  return isNearWhite(r, g, b) || isNearBlack(r, g, b) || isGray(r, g, b)
}

// ─── Extraction helpers ────────────────────────────────────────────────────────

/**
 * Extract colors from HTML via:
 *  1. <meta name="theme-color"> — highest priority, most intentional brand signal
 *  2. Hex literals inside <style> tags
 *  3. Hex literals inside inline style="" attributes
 *  4. Any other hex literals in the full source (lower weight)
 */
function extractColorsFromHtml(html: string): Map<string, number> {
  const counts = new Map<string, number>()

  const bump = (raw: string, weight: number) => {
    const hex = toValidHex(raw)
    if (!hex) return
    const [r, g, b] = hexToRgb(hex)
    if (isBoring(r, g, b)) return
    counts.set(hex, (counts.get(hex) ?? 0) + weight)
  }

  // 1. theme-color meta tag — weight 100
  const themeMeta = html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']+)["']/i)
                 ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']theme-color["']/i)
  if (themeMeta) bump(themeMeta[1].trim(), 100)

  // 2. <style> blocks — weight 5
  const styleBlocks = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
  for (const block of styleBlocks) {
    const hexes = block[1].matchAll(/#([0-9A-Fa-f]{3,6})\b/g)
    for (const m of hexes) bump('#' + m[1], 5)
  }

  // 3. inline style= attributes — weight 4
  const inlineStyles = [...html.matchAll(/style=["'][^"']*["']/gi)]
  for (const block of inlineStyles) {
    const hexes = block[0].matchAll(/#([0-9A-Fa-f]{3,6})\b/g)
    for (const m of hexes) bump('#' + m[1], 4)
  }

  // 4. Everything else (link[color], data attributes, etc.) — weight 1
  const allHex = html.matchAll(/#([0-9A-Fa-f]{6})\b/g)
  for (const m of allHex) bump('#' + m[1], 1)

  return counts
}

/** Deduplicate: keep at most one color per "bucket" (distance < 55). */
function deduplicate(hexes: string[]): string[] {
  const out: string[] = []
  for (const h of hexes) {
    if (!out.some(kept => colorDistance(kept, h) < 55)) out.push(h)
  }
  return out
}

// ─── Role assignment ───────────────────────────────────────────────────────────

interface Roles {
  background: string
  text: string
  accent: string
  colors: string[]
}

function assignRoles(palette: string[]): Roles {
  if (palette.length === 0) return FALLBACK

  const annotated = palette.map(hex => {
    const [r, g, b] = hexToRgb(hex)
    return { hex, lum: luminance(r, g, b), sat: saturation(r, g, b) }
  })

  // Background: darkest color in palette
  const bg = [...annotated].sort((a, b) => a.lum - b.lum)[0]

  // Text: if the lightest palette color is genuinely light, use it; else white
  const lightest = [...annotated].sort((a, b) => b.lum - a.lum)[0]
  const textColor = lightest.lum > 170 ? lightest.hex : '#F8FAFC'

  // Accent: most saturated color that is neither background nor text
  const accentCandidates = annotated.filter(c => c.hex !== bg.hex && c.hex !== lightest.hex)
  accentCandidates.sort((a, b) => b.sat - a.sat)
  const accent = accentCandidates[0]?.hex ?? palette[1] ?? '#6366F1'

  return { background: bg.hex, text: textColor, accent, colors: palette }
}

// ─── Route handler ─────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const urlParam = searchParams.get('url')

  if (!urlParam) {
    return NextResponse.json({ error: 'URL parameter required' }, { status: 400 })
  }

  try {
    let raw = urlParam.trim()
    if (!raw.startsWith('http')) raw = 'https://' + raw
    const parsed = new URL(raw)
    const hostname = parsed.hostname

    // ── Step 1: Fetch HTML and extract colors ──────────────────────────────────
    const htmlCounts = new Map<string, number>()

    try {
      const htmlRes = await fetch(`https://${hostname}`, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ' +
            'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(5000),
        redirect: 'follow',
      })
      if (htmlRes.ok) {
        const html = await htmlRes.text()
        for (const [hex, count] of extractColorsFromHtml(html)) {
          htmlCounts.set(hex, (htmlCounts.get(hex) ?? 0) + count)
        }
      }
    } catch {
      // network failure — fall through to manifest / fallback
    }

    // ── Step 2: Web app manifest (often contains brand colors) ─────────────────
    try {
      const manifestRes = await fetch(`https://${hostname}/manifest.json`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(3000),
      })
      if (manifestRes.ok) {
        const manifest = await manifestRes.json() as Record<string, unknown>
        for (const key of ['theme_color', 'background_color']) {
          const val = manifest[key]
          if (typeof val === 'string') {
            const hex = toValidHex(val)
            if (hex) {
              const [r, g, b] = hexToRgb(hex)
              if (!isBoring(r, g, b)) {
                htmlCounts.set(hex, (htmlCounts.get(hex) ?? 0) + 80)
              }
            }
          }
        }
      }
    } catch {
      // no manifest — fine
    }

    // ── Step 3: Build palette ──────────────────────────────────────────────────
    // Sort by weighted frequency, then deduplicate visually-similar colors
    const sorted = [...htmlCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([hex]) => hex)

    const palette = deduplicate(sorted).slice(0, 6)

    if (palette.length === 0) {
      return NextResponse.json(FALLBACK)
    }

    // ── Step 4: Assign semantic roles ──────────────────────────────────────────
    const result = assignRoles(palette)

    // Final safety net: validate every hex in the response
    const safeHex = (h: string) => (toValidHex(h) ?? FALLBACK.accent)
    return NextResponse.json({
      colors:     result.colors.map(safeHex),
      background: safeHex(result.background),
      text:       safeHex(result.text),
      accent:     safeHex(result.accent),
    })
  } catch (error) {
    console.error('Color extraction error:', error)
    return NextResponse.json(FALLBACK)
  }
}
