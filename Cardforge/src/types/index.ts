export interface CardData {
  fullName: string;
  jobTitle: string;
  companyName: string;
  email: string;
  phone: string;
  website: string;
  logoUrl: string | null;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
}

export interface ExtractedColors {
  background: string;
  text: string;
  accent: string;
}
