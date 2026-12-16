/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ivory: '#FBF5EA', gold: '#B8892B', golddk: '#8F6513', cocoa: '#2A1A08', cream: '#F4E7D2' },
    fontFamily: { serif: ['Cormorant Garamond', 'Georgia', 'serif'], sans: ['Montserrat', 'system-ui', 'sans-serif'] }
  }},
  plugins: []
}