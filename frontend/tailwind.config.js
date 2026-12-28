/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        netflix: {
          red: '#E50914',
          darkRed: '#B81D24',
          black: '#141414',
          darkGray: '#181818',
          card: '#1f1f1f',
          lightGray: '#2f2f2f',
          textMuted: '#aaaaaa',
          accentPurple: '#7c3aed',
          accentPink: '#ec4899',
          accentCyan: '#06b6d4',
        },
        cyber: {
          bg: '#060709',
          surface: '#0b0d12',
          elevated: '#10131a',
          ink: '#eceff3',
          muted: 'rgba(236, 239, 243, 0.56)',
          pill: '#f0f0eb',
          accent: '#86bece',
          hairline: 'rgba(236, 239, 243, 0.12)',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'hero-xl': ['clamp(3.2rem, 11vw, 9.5rem)', { lineHeight: '0.92', letterSpacing: '-0.04em' }],
      },
      boxShadow: {
        'glow-red': '0 0 25px rgba(229, 9, 20, 0.4)',
        'glow-purple': '0 0 25px rgba(124, 58, 237, 0.4)',
        'glow-cyan': '0 0 28px rgba(134, 190, 206, 0.22)',
        'glow-cyan-sm': '0 0 14px rgba(134, 190, 206, 0.3)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.48)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
