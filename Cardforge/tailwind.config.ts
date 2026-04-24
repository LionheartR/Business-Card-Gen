import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['DM Serif Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'dot-grid': 'radial-gradient(circle, #e5e7eb 0.5px, transparent 0.5px)',
      },
      backgroundSize: {
        'dot-grid': '16px 16px',
      },
    },
  },
  plugins: [],
}
export default config
