/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './404.html',
    './js/**/*.js',
    './css/tailwind.css',   /* picks up @layer components classes */
  ],
  theme: {
    extend: {
      colors: {
        red: {
          brand: '#B51F27',
          dark:  '#851820',
          light: '#f9e5e6',
        },
        offwhite: '#FFF8F7',
        tinted:   '#FFF3F3',
        border:   '#e8d8d9',
        muted:    '#6b6b6b',
        text:     '#292929',
      },
      fontFamily: {
        display: [
          '"Palatino Linotype"', 'Palatino', '"Book Antiqua"', 'Georgia', 'serif',
        ],
        body: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
          '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
      },
      boxShadow: {
        sm: '0 1px 3px rgba(181,31,39,.08), 0 1px 2px rgba(0,0,0,.04)',
        md: '0 4px 16px rgba(181,31,39,.10), 0 2px 6px rgba(0,0,0,.06)',
        lg: '0 8px 32px rgba(181,31,39,.12), 0 4px 12px rgba(0,0,0,.08)',
        xl: '0 16px 48px rgba(181,31,39,.14), 0 6px 18px rgba(0,0,0,.10)',
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '20px',
      },
      maxWidth: {
        site: '1200px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
