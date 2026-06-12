/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#05070a',
        panel: '#0b1118',
        line: 'rgba(148, 163, 184, .18)',
        cyanx: '#22d3ee',
        greenx: '#72f2a3',
      },
      boxShadow: {
        glow: '0 0 30px rgba(34, 211, 238, .18)',
      },
    },
  },
  plugins: [],
};

