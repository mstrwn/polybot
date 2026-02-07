/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- MATRIX THEME COLORS (From Plan) ---
        matrix: {
          bg: {
            primary: '#000000',        // Pure black base
            secondary: '#0a0a0a',      // Slightly raised surfaces
            tertiary: '#111111',       // Cards and panels
            accent: '#001100',         // Subtle green tint
          },
          text: {
            primary: '#00ff00',        // Bright green
            secondary: '#00cc00',      // Medium green
            tertiary: '#009900',       // Darker green
            muted: '#666666',          // Neutral gray
          },
          border: {
            primary: '#00ff00',
            secondary: '#00aa00',
            error: '#ff0040',
          },
          status: {
            success: '#00ff00',
            error: '#ff0040',
            warning: '#ffff00',
          }
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'], // Шрифт терминала
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'text-flicker': 'text-flicker 3s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 10px #00ff00, 0 0 20px rgba(0, 255, 0, 0.4)' },
          '50%': { boxShadow: '0 0 20px #00ff00, 0 0 30px rgba(0, 255, 0, 0.6)' },
        },
        'text-flicker': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
          '75%': { opacity: '0.9' },
        }
      }
    },
  },
  plugins: [],
}