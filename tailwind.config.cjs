module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        stocksmart: {
          primary: '#7FC7FF',
          accent: '#BEEBFF',
          bg: '#FFFFFF',
          'text-muted': 'rgba(0,0,0,0.45)',
          'text-strong': '#0B2540'
        }
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'ui-sans-serif', 'system-ui']
      }
    }
  },
  plugins: []
}
