/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // TripMind AI Warm Golden Editorial Palette
        tripmind: {
          yellow: {
            DEFAULT: '#F5BE38',
            50: '#FDF9EC',
            100: '#FBF2D5',
            200: '#F8E5AB',
            300: '#F6D780',
            400: '#F5C854',
            500: '#F5BE38', // Hero warm golden yellow
            600: '#DF9F1C',
            700: '#B87B11',
            800: '#8A580C',
            900: '#5C3806',
            950: '#3D2403',
          },
          charcoal: {
            DEFAULT: '#22272E',
            50: '#F6F8FA',
            100: '#EAECEF',
            200: '#D1D5DA',
            300: '#959DA5',
            500: '#586069',
            700: '#2F363D',
            800: '#252B32',
            900: '#1F242A',
            950: '#181C21',
          },
          ivory: {
            DEFAULT: '#FAF6EC',
            50: '#FFFEFA',
            100: '#FAF6EC',
            200: '#F3ECDC',
            300: '#EAE0C9',
          },
          coral: {
            DEFAULT: '#E65353',
            50: '#FEF2F2',
            100: '#FDE2E2',
            500: '#E65353',
            600: '#D23C3C',
            700: '#B52828',
          },
          forest: {
            DEFAULT: '#456B4E',
            50: '#F2F8F4',
            100: '#E2F0E6',
            500: '#456B4E',
            600: '#35563D',
            700: '#27422D',
          },
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'warm-sm': '0 2px 8px -2px rgba(34, 39, 46, 0.06)',
        'warm-md': '0 8px 24px -4px rgba(34, 39, 46, 0.08), 0 2px 6px -1px rgba(34, 39, 46, 0.04)',
        'warm-lg': '0 16px 36px -6px rgba(34, 39, 46, 0.12), 0 4px 12px -2px rgba(34, 39, 46, 0.06)',
        'warm-xl': '0 24px 48px -12px rgba(34, 39, 46, 0.18)',
        'gold-glow': '0 10px 30px -5px rgba(245, 190, 56, 0.4)',
        'coral-glow': '0 10px 25px -5px rgba(230, 83, 83, 0.35)',
        'card-dark': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}


