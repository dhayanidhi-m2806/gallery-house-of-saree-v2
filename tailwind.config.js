/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#ffffff',
        cream: '#f3ebdd',
        sand: '#e8dcc8',
        maroon: { DEFAULT: '#5b1428', d: '#3f0d1c' },
        gold: { DEFAULT: '#b8924f', l: '#d9bd84' },
        ink: '#241a1c',
        muted: '#6f625f',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['Oswald', 'Impact', 'sans-serif'],
        sans: ['Jost', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        lift: '0 18px 40px -22px rgba(63,13,28,.45)',
      },
      maxWidth: { site: '1280px' },
    },
  },
  plugins: [],
};
