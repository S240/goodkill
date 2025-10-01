/** Tailwind CSS config (CLI mode) */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066FF',
      },
      borderRadius: {
        'button': '4px',
      }
    },
  },
  plugins: [],
};
