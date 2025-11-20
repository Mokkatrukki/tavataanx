/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./views/**/*.ejs', './src/**/*.ts'],
  theme: {
    extend: {
      colors: {
        primary: '#D94F1F',
        secondary: '#E67E22',
        tertiary: '#F39C12',
        bg: '#FBF8F1',
        'bg-alt': '#F5EFE0',
        text: '#2C2416',
        'text-muted': '#6B5D4F',
        border: '#D4C4A8',
        success: '#27AE60',
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', '"Courier New"', 'Courier', 'monospace'],
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      borderRadius: {
        none: '0',
      },
    },
  },
  plugins: [],
};
