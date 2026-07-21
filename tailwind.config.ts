import type { Config } from 'tailwindcss';

// Brand palette derived from the Chef Story menu boards:
// deep navy ink + rust-brick accent on warm paper. Executed clean (app), not vintage.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#16233D',       // primary text / navy
        brick: '#9E2A2B',     // accent (buttons, highlights)
        paper: '#FBF7EE',     // app background
        surface: '#FFFFFF',
        muted: '#5B6472',
        line: '#EAE3D5',      // borders
        veg: '#2E7D32',
        nonveg: '#C62828',
        egg: '#E8A317',
      },
      fontFamily: {
        // Provisional — final display/body pairing is decided in the UI design pass.
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(22,35,61,0.04), 0 8px 24px rgba(22,35,61,0.06)',
        card: '0 1px 3px rgba(22,35,61,0.06), 0 12px 32px rgba(22,35,61,0.08)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
