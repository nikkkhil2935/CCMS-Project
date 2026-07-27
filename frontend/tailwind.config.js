/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          base: '#F7F8FA',      // App overall background (light)
          card: '#FFFFFF',      // White cards/panels
          sidebar: '#F0F4F8',   // Light clinical sidebar/co-pilot panel
          accent: '#EBF1F6'     // Subtle grey-blue hover/active
        },
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#2563EB',
          600: '#1A56DB',      // AIVOA Primary brand blue
          700: '#1D4ED8',
        },
        ai: {
          highlight: '#FEF3C7', // Amber flash background when field updates
          border: '#F59E0B',
          badge: '#2563EB'
        },
        severity: {
          critical: '#DC2626',
          major: '#D97706',
          minor: '#059669',
        }
      },
      keyframes: {
        flashAmber: {
          '0%': { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
          '70%': { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
          '100%': { backgroundColor: '#FFFFFF', borderColor: '#E2E6EA' }
        },
        pulseGlow: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 }
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(100%)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        }
      },
      animation: {
        'ai-flash': 'flashAmber 2.5s ease-in-out forwards',
        'pulse-glow': 'pulseGlow 1.5s infinite ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      }
    },
  },
  plugins: [],
}
