/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          // Soft blue primary palette
          50: '#eef5fd',
          100: '#d7e8fa',
          200: '#b0d0f4',
          300: '#82b4ec',
          400: '#5ba0e6',
          500: '#4A90E2', // primary soft blue
          600: '#3a76bd',
          700: '#2f5f97',
          800: '#284d78',
          900: '#233f61',
        },
        sunny: {
          // Pastel yellow accent palette
          50: '#fffdf2',
          100: '#fff8d9',
          200: '#fff0ad',
          300: '#ffe775',
          400: '#ffdd52',
          500: '#ffd23f',
          600: '#e6b52e',
          700: '#bf8f22',
        },
      },
      fontFamily: {
        display: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(74, 144, 226, 0.25)',
        card: '0 8px 30px -10px rgba(40, 77, 120, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'blob': {
          '0%, 100%': { borderRadius: '42% 58% 63% 37% / 41% 44% 56% 59%' },
          '50%': { borderRadius: '58% 42% 37% 63% / 56% 59% 41% 44%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        blob: 'blob 12s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
