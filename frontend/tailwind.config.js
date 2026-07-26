/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        futo: {
          green: {
            DEFAULT: '#005A36', // Deep forest green
            dark: '#003D24',
            light: '#E6F4EA',
            accent: '#00A36C'
          },
          maroon: {
            DEFAULT: '#7B0000', // Rich maroon
            dark: '#540000',
            light: '#FDF2F2'
          },
          gold: {
            DEFAULT: '#D4AF37', // FUTO golden emblem accent
            dark: '#AA8811',
            light: '#FFF9E6'
          }
        }
      }
    },
  },
  plugins: [],
}
