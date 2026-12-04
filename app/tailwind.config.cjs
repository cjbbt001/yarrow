/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        line: 'var(--line)',
        cinnabar: 'var(--cinnabar)',
        bronze: 'var(--bronze)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        zh: ['"Songti SC"', '"STSong"', '"SimSun"', 'serif'],
      },
      borderRadius: {
        card: '2px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
