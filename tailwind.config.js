/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // <--- ESTO ARREGLA EL MODO OSCURO
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}