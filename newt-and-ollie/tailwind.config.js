/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#faf8f5',
        ink: '#2b2620',
        amber: '#b5761f',
      },
    },
  },
  plugins: [],
};
