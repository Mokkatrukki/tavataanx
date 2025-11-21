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
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.6' }],
        lg: ['1.125rem', { lineHeight: '1.6' }],
        xl: ['1.5rem', { lineHeight: '1.4' }],
        '2xl': ['2rem', { lineHeight: '1.3' }],
      },
      borderRadius: {
        none: '0',
      },
      lineHeight: {
        relaxed: '1.7',
        loose: '1.8',
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
    },
  },
  plugins: [],
};
