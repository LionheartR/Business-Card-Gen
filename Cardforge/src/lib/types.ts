export interface CardData {
  fullName: string
  jobTitle: string
  companyName: string
  websiteUrl: string
  email: string
  phoneNumber: string
  logoUrl?: string
  backgroundColor: string
  textColor: string
  accentColor: string
  fontPairing: 'dm-serif-dm-sans' | 'playfair-inter' | 'space-grotesk-manrope' | 'cormorant-jost' | 'bebas-neue-work-sans' | 'fraunces-plus-jakarta'
  orientation: 'horizontal' | 'vertical'
}

export interface Template {
  id: string
  name: string
  card_data: CardData
  created_at: string
}

export interface SavedTemplate {
  id?: string
  name: string
  card_data: CardData
  created_at?: string
}
