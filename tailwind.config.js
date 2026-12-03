/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif']
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        kenburns: {
          '0%': { transform: 'scale(1) translate3d(0, 0, 0)' },
          '50%': { transform: 'scale(1.09) translate3d(-1.5%, -1%, 0)' },
          '100%': { transform: 'scale(1) translate3d(0, 0, 0)' }
        }
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.35s ease-out both',
        kenburns: 'kenburns 22s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
