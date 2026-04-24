# CardForge - Next.js Business Card Generator

## Project Overview
CardForge is a premium business card generator with real-time editing, template management, and export capabilities.

## Setup Checklist

- [x] Verify that the copilot-instructions.md file in the .github directory is created.
- [ ] Clarify Project Requirements
- [ ] Scaffold the Project
- [ ] Customize the Project
- [ ] Install Required Extensions
- [ ] Compile the Project
- [ ] Create and Run Task
- [ ] Launch the Project
- [ ] Ensure Documentation is Complete

## Tech Stack
- Next.js 14 with App Router
- TypeScript
- Tailwind CSS
- Supabase (template persistence)
- QR Code: qrcode.react
- Color Extraction: color-thief-browser
- Export: html-to-image

## Key Features
1. Two-panel business card editor
2. Real-time preview
3. QR code generation
4. Logo upload with color extraction
5. Style system with font pairings and color editor
6. Template saving/loading via Supabase
7. Print and PNG export
8. Website color extraction API

## Required Environment Variables
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
