/** @type {import('tailwindcss').Config} */
// NestMate theme (colours and fonts from docs/planning/01-PLAN-AND-SOLUTION.md §7)
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2', // page background
        ink: '#1F2937', // main text
        primary: '#E2725B', // terracotta: buttons / CTAs
        sage: '#7FA88A', // lifestyle chips
      },
      fontFamily: {
        display: ['Fraunces', 'serif'], // headings
        sans: ['Inter', 'sans-serif'], // body text
      },
    },
  },
  plugins: [],
};
