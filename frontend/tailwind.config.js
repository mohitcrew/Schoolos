/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      colors: {
        'brand-cream': '#F6F3EC',
        'brand-dark': '#1C2421',
        'surface-obsidian': '#23413A',
        'surface-card': '#FFFFFF',
        'surface-tint': '#ECE8DF',
        'brand-accent': '#23413A',
        'blue-rich': '#1C2421',
        'blue-cerulean': '#5F6662',
        'blue-sky': '#E8A317',
        'accent-soft': '#FDF3DC',
        'accent-dark-ui': '#E8A317',
      },
    },
  },
  plugins: [],
};
