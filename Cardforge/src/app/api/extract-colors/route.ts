import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json(
      { error: 'URL parameter is required' },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`)
    }

    const html = await response.text()

    // Extract colors from HTML and CSS
    const colors: Record<string, number> = {}

    // Extract hex colors
    const hexRegex = /#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b/g
    let match
    while ((match = hexRegex.exec(html)) !== null) {
      const color = '#' + match[1]
      colors[color.toUpperCase()] = (colors[color.toUpperCase()] || 0) + 1
    }

    // Extract rgb colors
    const rgbRegex = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g
    while ((match = rgbRegex.exec(html)) !== null) {
      const r = parseInt(match[1], 10)
      const g = parseInt(match[2], 10)
      const b = parseInt(match[3], 10)
      const hex = `#${[r, g, b]
        .map((x) => x.toString(16).padStart(2, '0').toUpperCase())
        .join('')}`
      colors[hex] = (colors[hex] || 0) + 1
    }

    // Sort by frequency and return top 5
    const topColors = Object.entries(colors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([color]) => color)

    // Filter out white and black if possible
    const filteredColors = topColors.filter(
      (color) => !['#FFFFFF', '#000000', '#FFF', '#000'].includes(color)
    )

    const result = filteredColors.length > 0 ? filteredColors : topColors.slice(0, 3)

    return NextResponse.json({ colors: result })
  } catch (error) {
    console.error('Color extraction error:', error)
    return NextResponse.json(
      { error: 'Failed to extract colors from website' },
      { status: 500 }
    )
  }
}
