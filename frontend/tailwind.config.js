/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Tema Innova Clean (varianta A "Luminos")
        ink: '#10201A',
        muted: '#5B6B64',
        canvas: '#F4F7F5',
        mint: '#E5F4EC',
        forest: '#0F3D2E',
        panel: '#FFFFFF',
        line: '#E3EAE6',
        // Numele vechi raman, ca paginile existente sa preia automat culorile noi.
        cyanx: '#0B7A55',
        greenx: '#067647',
      },
      boxShadow: {
        glow: '0 1px 2px rgba(16, 32, 26, .04)',
      },
    },
  },
  plugins: [],
};
