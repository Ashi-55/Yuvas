/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'], display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'sans-serif'] },
      colors: {
        brand: { 50: '#EEF7F1', 100: '#D8EDDF', 200: '#B2DBC1', 300: '#7FC09A', 400: '#4BA073', 500: '#2A8355', 600: '#1B6A44', 700: '#14543A', 800: '#103F2D', 900: '#0B2B1F' },
        sun: { 50: '#FFF8E6', 100: '#FFEFC2', 200: '#FFDF85', 300: '#FFCB47', 400: '#F7B316', 500: '#E59A0B', 600: '#C27806', 700: '#8F5806' },
        ink: { 50: '#F6F7F5', 100: '#EBEDE9', 200: '#D8DCD5', 300: '#B7BDB2', 400: '#8A9285', 500: '#656D61', 600: '#4A5147', 700: '#343A32', 800: '#22271F', 900: '#141813' },
        clay: { 50: '#FDF1ED', 500: '#D9573A', 600: '#B8432A' },
      },
      boxShadow: { card: '0 1px 2px rgba(20,24,19,.04), 0 4px 16px rgba(20,24,19,.06)', pop: '0 12px 40px rgba(11,43,31,.18)' },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'none' } },
        sheet: { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '70%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)', opacity: 1 } },
        draw: { to: { strokeDashoffset: 0 } },
        shimmer: { to: { backgroundPosition: '-200% 0' } },
        ping2: { '75%,100%': { transform: 'scale(2.2)', opacity: 0 } },
      },
      animation: { fadeUp: 'fadeUp .35s ease both', sheet: 'sheet .3s cubic-bezier(.2,.8,.2,1) both', pop: 'pop .45s cubic-bezier(.2,.8,.2,1) both', draw: 'draw .6s .2s ease forwards', shimmer: 'shimmer 1.4s linear infinite', ping2: 'ping2 1.6s cubic-bezier(0,0,.2,1) infinite' },
    },
  },
  plugins: [],
}
