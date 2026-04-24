# CardForge - Premium Business Card Generator

A modern, feature-rich business card generator built with Next.js. Create stunning professional business cards with real-time editing, QR codes, template management, and one-click export.

![CardForge](https://img.shields.io/badge/built%20with-Next.js%2014-000?style=flat-square)
![TypeScript](https://img.shields.io/badge/typescript-5.0+-3178c6?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/tailwind%20css-3.0+-38b2ac?style=flat-square)

## Features

✨ **Core Features**
- 📝 Two-panel real-time editor with live preview
- 🎨 Professional business card layout (3.5" × 2" standard)
- 🔗 Automatic QR code generation from website URL
- 📷 Logo upload with intelligent color extraction
- 🎯 6+ professional font pairings from Google Fonts
- 🌈 40+ curated colors organized by mood
- 📐 Horizontal and vertical card orientations
- 🖼️ Full HSL color wheel for custom colors

## Advanced Features

📦 **Template Management**
- Save unlimited templates to Supabase
- Quick-load previous designs
- Organize and delete templates
- Full card state preservation (JSON)

🌐 **Website Integration**
- Extract dominant colors directly from any website
- Server-side color analysis to avoid CORS issues
- Automatic palette suggestions

💾 **Export Options**
- 🖨️ Print-ready with exact dimensions
- 📸 High-resolution PNG export (3x scale)
- Professional print stylesheet

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **QR Codes**: qrcode.react
- **Color Extraction**: color-thief-browser
- **Export**: html-to-image
- **Fonts**: Google Fonts API

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (for template saving)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cardforge.git
   cd cardforge
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Set up Supabase**
   
   In your Supabase project dashboard, run this SQL:
   ```sql
   CREATE TABLE templates (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     name TEXT NOT NULL,
     card_data JSONB NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Enable RLS if desired
   ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Creating a Business Card

1. **Fill in your details** in the left panel
   - Name, job title, company, email, phone, website

2. **Upload a logo** (optional)
   - Colors are automatically extracted and applied

3. **Customize the style**
   - Choose a font pairing
   - Select card orientation
   - Pick colors from palettes or use custom colors

4. **Save as template** (optional)
   - Click "Save Current Template"
   - Load previously saved designs instantly

### Export Your Card

- **Print**: Click "Print Card" for print-ready output
- **PNG**: Click "Download PNG" for social media or digital sharing

## Project Structure

```
cardforge/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── extract-colors/     # Website color extraction API
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Main application
│   │   └── globals.css
│   ├── components/
│   │   ├── CardEditor.tsx          # Form for card details
│   │   ├── CardPreview.tsx         # Live preview with QR code
│   │   ├── StylePanel.tsx          # Color and font controls
│   │   └── TemplatesPanel.tsx      # Template management
│   └── lib/
│       ├── supabase.ts             # Supabase client
│       ├── types.ts                # TypeScript interfaces
│       ├── constants.ts            # Colors, fonts, defaults
│       └── utils.ts                # Helper functions
├── public/
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## API Routes

### GET `/api/extract-colors`

Extracts dominant colors from a webpage.

**Query Parameters:**
- `url` (required): The website URL to analyze

**Response:**
```json
{
  "colors": ["#1E3A5F", "#0080FF", "#FFFFFF"]
}
```

## Font Pairings

CardForge includes 6 professional font pairings:

1. **DM Serif Display + DM Sans** - Modern elegance
2. **Playfair Display + Inter** - Timeless luxury
3. **Space Grotesk + Manrope** - Contemporary bold
4. **Cormorant + Jost** - Classical sophistication
5. **Bebas Neue + Work Sans** - Urban energy
6. **Fraunces + Plus Jakarta Sans** - Creative style

## Color Palettes

- **Earthy**: Terracotta, Sage, Clay, Olive, Sand...
- **Corporate**: Navy, Steel, Charcoal, Slate, Midnight...
- **Vibrant**: Electric Blue, Hot Pink, Neon Green...
- **Pastel**: Blush, Peach, Pale Yellow, Mint...
- **Monochrome**: Black, Grays, White...

## Deployment

### Deploy to Vercel

1. **Push your code to GitHub**
   ```bash
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your CardForge repository

3. **Set environment variables**
   - Add `NEXT_PUBLIC_SUPABASE_URL`
   - Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Deploy**
   - Vercel will automatically build and deploy

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Android)

## Known Limitations

- Color extraction works best with PNG/JPG logos
- Website color extraction may vary based on site structure
- Very large images (>5MB) may take time to process

## Roadmap

- [ ] Multi-language support
- [ ] Additional card sizes (business card variants)
- [ ] Batch download templates
- [ ] Collaborative templates
- [ ] Mobile app version
- [ ] Design presets/themes

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please open a GitHub issue or contact [your-email@example.com](mailto:your-email@example.com)

---

Built with ❤️ using Next.js and Tailwind CSS
