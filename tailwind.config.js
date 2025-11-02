/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#00bcd4',
        'primary-hover': '#00acc1',
        'primary-light': '#e0f7fa',
        'primary-dark': '#0097a7',
        'background-light': '#f5f5f5',
        'background-dark': '#0a0a0a',
        'surface-light': '#ffffff',
        'surface-dark': '#171717',
        'accent-blue': '#42a5f5',
        'accent-purple': '#ab47bc',
        'accent-orange': '#ff7043',
        'accent-green': '#26c6da',
        'accent-red': '#ef5350',
      },
      fontFamily: {
        display: ['Work Sans', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card': '0 0 0 1px rgb(0 0 0 / 0.05)',
      },
    },
  },
  plugins: [],
}
