export const extractDominantColors = async (imageUrl: string): Promise<[number, number, number][]> => {
  try {
    const { ColorThief } = await import('color-thief-browser')
    const colorThief = new ColorThief()
    
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'Anonymous'
      
      img.onload = () => {
        try {
          const palette = colorThief.getPalette(img, 2)
          resolve(palette as [number, number, number][])
        } catch (error) {
          reject(error)
        }
      }
      
      img.onerror = () => {
        reject(new Error('Failed to load image'))
      }
      
      img.src = imageUrl
    })
  } catch (error) {
    console.error('Error extracting colors:', error)
    throw error
  }
}

export const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

export const hexToRgb = (hex: string): [number, number, number] | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : null
}

export const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

export const getFontFamily = (pairing: string): { display: string; body: string } => {
  const fonts: Record<string, { display: string; body: string }> = {
    'dm-serif-dm-sans': { display: 'DM Serif Display', body: 'DM Sans' },
    'playfair-inter': { display: 'Playfair Display', body: 'Inter' },
    'space-grotesk-manrope': { display: 'Space Grotesk', body: 'Manrope' },
    'cormorant-jost': { display: 'Cormorant', body: 'Jost' },
    'bebas-neue-work-sans': { display: 'Bebas Neue', body: 'Work Sans' },
    'fraunces-plus-jakarta': { display: 'Fraunces', body: 'Plus Jakarta Sans' },
  }
  return fonts[pairing] || fonts['dm-serif-dm-sans']
}

export const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = error => reject(error)
  })
}
