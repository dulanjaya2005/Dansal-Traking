/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdba8',
          300: '#ffc071',
          400: '#ff9a38',
          500: '#ff7c11',
          600: '#f05f07',
          700: '#c74408',
          800: '#9e360f',
          900: '#7f2e10',
        },
        lotus: {
          50: '#fff0f3',
          100: '#ffe0e8',
          200: '#ffc6d5',
          300: '#ff9db5',
          400: '#ff6490',
          500: '#ff3370',
          600: '#ed1155',
          700: '#c80845',
          800: '#a60a3d',
          900: '#8c0d38',
        },
        jade: {
          50: '#edfff7',
          100: '#d5ffee',
          200: '#aeffdc',
          300: '#70ffc2',
          400: '#2bfaa2',
          500: '#00e882',
          600: '#00c068',
          700: '#009654',
          800: '#067545',
          900: '#07603a',
        }
      },
      fontFamily: {
        sinhala: ['Noto Sans Sinhala', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
