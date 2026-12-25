// Colours that change with the theme are read from CSS variables (see app/globals.css).
// The names keep their dark-theme meaning: zinc-50 is "strongest text" and `white` is the colour
// of faint borders and washes, so in the light theme they turn dark.
const themed = (name) => `rgb(var(--${name}) / <alpha-value>)`
const scale = (name, steps) => Object.fromEntries(steps.map((step) => [step, themed(`${name}-${step}`)]))

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        page: themed('page'),
        card: themed('card'),
        white: themed('overlay'),
        zinc: scale('zinc', [50, 100, 200, 300, 400, 500, 600, 900, 950]),
        cyan: scale('cyan', [100, 200, 300, 400]),
        emerald: scale('emerald', [300, 400]),
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        geist: ['var(--font-geist)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'geist-mono': ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [
    ({ addVariant }) => {
      // The stadium's picker sits beside the picture where there is room, also on a phone held sideways
      addVariant('side', '@media (min-width: 1024px), (min-width: 640px) and (orientation: landscape)')
      addVariant('short', '@media (max-height: 500px)')
    },
  ],
}
