/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        niksen: {
          black: '#000000',
          white: '#ffffff',
          light: '#fafafa',
          border: '#f0f0f0',
          muted: '#8e95a5',
          dark: '#121212',
          surface: '#0c0e12',
          accent: '#f00f00'
        }
      },
      fontFamily: {
        sans: ['"Inter"', '"PP Neue Montreal"', 'Geist', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Space Grotesk"', '"PP Neue Montreal"', 'sans-serif'],
        serif: ['"PP Frama"', '"Instrument Serif"', '"Cormorant Garamond"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace']
      },
      scale: {
        '106': '1.06'
      },
      fontSize: {
        'xxs': ['11px', { lineHeight: '1.2', letterSpacing: '0.06em' }],
        'xs': ['12px', { lineHeight: '1.3', letterSpacing: '0.04em' }],
        'sm': ['13px', { lineHeight: '1.4' }],
        'display': ['clamp(1.75rem, 3.5vw, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'editorial': ['clamp(1.5rem, 2.5vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }]
      },
      aspectRatio: {
        'portrait': '5 / 7'
      },
      borderRadius: {
        'micro': '2px'
      }
    }
  },
  plugins: []
};
