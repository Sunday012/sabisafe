/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: '#0D261F',
        emeraldbrand: '#0F766E',
        emeralddeep: '#0B5E58',
        muted: '#475953',
        subtle: '#768781',
        stonebg: '#F6F5F1',
        stonecard: '#EFECE4',
        line: '#E4E6E1',
        sage: '#E6F4F1',
        sagestroke: '#CBE3DD',
      },
    },
  },
  plugins: [],
}
