/** @type {import('tailwindcss').Config} */
function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`
    }
    return `rgb(var(${variableName}))`
  }
}

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        void: withOpacity('--bg-void'),
        surface: withOpacity('--bg-surface'),
        panel: withOpacity('--bg-panel'),
        border: withOpacity('--border'),
        muted: withOpacity('--border-mid'),
        dim: withOpacity('--text-dim'),
        ghost: withOpacity('--text-ghost'),
        silver: withOpacity('--text-silver'),
        snow: withOpacity('--text-snow'),
        shopee: '#ee4d2d',
        'shopee-dim': withOpacity('--shopee-dim'),
        success: '#22c55e',
        'success-dim': withOpacity('--success-dim'),
        warn: '#f59e0b',
        'warn-dim': withOpacity('--warn-dim'),
        error: '#ef4444',
        'error-dim': withOpacity('--error-dim'),
        accent: '#6366f1',
        'accent-dim': withOpacity('--accent-dim'),
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease forwards',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'scan': 'scan 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(400%)' },
        },
      },
    },
  },
  plugins: [],
}
