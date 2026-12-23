/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FAF6F1',
          100: '#F4EDE4',
          200: '#ECE1D3',
        },
        sand: {
          100: '#F0E6DA',
          200: '#E3D5C3',
          300: '#D4B596',
          400: '#BC9673',
          500: '#A47B56',
          600: '#856041',
        },
        espresso: {
          500: '#6D6258',
          600: '#554B43',
          700: '#3D352E',
          800: '#2C241E',
          900: '#1F1B18',
          950: '#14110F',
        },
        safe: {
          bg: '#E8F5EE',
          border: '#9BD0B2',
          text: '#145A38',
          solid: '#157347',
        },
        warn: {
          bg: '#FFF4DE',
          border: '#E9C47B',
          text: '#854D00',
          solid: '#B4690E',
        },
        danger: {
          bg: '#FDECEB',
          border: '#E5A3A0',
          text: '#8F1D19',
          solid: '#B42318',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Telugu"', 'system-ui', '-apple-system', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'soft-card': '0 1px 2px rgba(31, 27, 24, 0.04), 0 8px 24px -16px rgba(31, 27, 24, 0.14)',
        'soft-hover': '0 2px 6px rgba(31, 27, 24, 0.06), 0 12px 28px -14px rgba(31, 27, 24, 0.18)',
        'espresso-btn': '0 8px 20px -10px rgba(31, 27, 24, 0.45)',
      },
    },
  },
  plugins: [],
};
