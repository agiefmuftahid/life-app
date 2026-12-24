/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './context/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        warmBg: '#FAF9F6',
        warmSurface: '#FFFFFF',
        warmBorder: '#E8E5DF',
        warmText: '#2B2A29',
        warmMuted: '#6E6A65',
        terracotta: {
          DEFAULT: '#D96B43',
          hover: '#C25A34',
        },
        sage: {
          DEFAULT: '#4E7A65',
          hover: '#3F6553',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
