export const FONT_PAIRINGS = {
  'dm-serif-dm-sans': {
    display: 'DM Serif Display',
    body: 'DM Sans',
    label: 'DM Serif Display + DM Sans',
  },
  'playfair-inter': {
    display: 'Playfair Display',
    body: 'Inter',
    label: 'Playfair Display + Inter',
  },
  'space-grotesk-manrope': {
    display: 'Space Grotesk',
    body: 'Manrope',
    label: 'Space Grotesk + Manrope',
  },
  'cormorant-jost': {
    display: 'Cormorant',
    body: 'Jost',
    label: 'Cormorant + Jost',
  },
  'bebas-neue-work-sans': {
    display: 'Bebas Neue',
    body: 'Work Sans',
    label: 'Bebas Neue + Work Sans',
  },
  'fraunces-plus-jakarta': {
    display: 'Fraunces',
    body: 'Plus Jakarta Sans',
    label: 'Fraunces + Plus Jakarta Sans',
  },
}

export const COLOR_PALETTES = {
  earthy: [
    { name: 'Terracotta', hex: '#C84B31' },
    { name: 'Sage', hex: '#9CAF88' },
    { name: 'Clay', hex: '#A0826D' },
    { name: 'Olive', hex: '#6B8E23' },
    { name: 'Sand', hex: '#D4A574' },
    { name: 'Forest', hex: '#355E3B' },
    { name: 'Rust', hex: '#9B4F4F' },
    { name: 'Moss', hex: '#8B7355' },
  ],
  corporate: [
    { name: 'Navy', hex: '#1E3A5F' },
    { name: 'Steel', hex: '#5A6C7D' },
    { name: 'Charcoal', hex: '#36454F' },
    { name: 'Slate', hex: '#708090' },
    { name: 'Midnight', hex: '#0F1419' },
    { name: 'Graphite', hex: '#464646' },
    { name: 'Pewter', hex: '#B0B0B0' },
    { name: 'Smoke', hex: '#738A9F' },
  ],
  vibrant: [
    { name: 'Electric Blue', hex: '#0080FF' },
    { name: 'Hot Pink', hex: '#FF1493' },
    { name: 'Neon Green', hex: '#39FF14' },
    { name: 'Cyan', hex: '#00FFFF' },
    { name: 'Magenta', hex: '#FF00FF' },
    { name: 'Orange', hex: '#FF6B00' },
    { name: 'Lime', hex: '#CCFF00' },
    { name: 'Purple', hex: '#9D00FF' },
  ],
  pastel: [
    { name: 'Blush', hex: '#FFB3BA' },
    { name: 'Peach', hex: '#FFDFBA' },
    { name: 'Pale Yellow', hex: '#FFFACD' },
    { name: 'Mint', hex: '#BAFFC9' },
    { name: 'Sky Blue', hex: '#BAE1FF' },
    { name: 'Lavender', hex: '#E0BBE4' },
    { name: 'Powder Pink', hex: '#FFC0CB' },
    { name: 'Cream', hex: '#FFFDD0' },
  ],
  monochrome: [
    { name: 'Black', hex: '#000000' },
    { name: 'Dark Gray', hex: '#333333' },
    { name: 'Medium Gray', hex: '#666666' },
    { name: 'Light Gray', hex: '#999999' },
    { name: 'Silver', hex: '#CCCCCC' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Off White', hex: '#F5F5F5' },
    { name: 'Charcoal', hex: '#1A1A1A' },
  ],
}

export const DEFAULT_CARD_DATA = {
  fullName: 'John Doe',
  jobTitle: 'Product Designer',
  companyName: 'Creative Studio',
  websiteUrl: 'https://example.com',
  email: 'john@example.com',
  phoneNumber: '+1 (555) 123-4567',
  backgroundColor: '#1E3A5F',
  textColor: '#FFFFFF',
  accentColor: '#0080FF',
  fontPairing: 'dm-serif-dm-sans' as const,
  orientation: 'horizontal' as const,
}

export const HSL_COLOR_WHEEL = [
  '#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#4B0082', '#9400D3',
]
