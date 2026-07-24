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
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-red': '0 0 25px rgba(229, 9, 20, 0.4)',
        'glow-purple': '0 0 25px rgba(124, 58, 237, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
