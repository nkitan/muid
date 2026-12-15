/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        secondary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        warning: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
          950: '#422006',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
          950: '#450a0a',
        },
        surface: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 3s infinite',
        'spin-slow': 'spin 3s linear infinite',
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
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: theme('colors.surface.700'),
            a: {
              color: theme('colors.primary.500'),
              '&:hover': {
                color: theme('colors.primary.600'),
              },
            },
            h1: {
              color: theme('colors.surface.900'),
              fontWeight: '700',
            },
            h2: {
              color: theme('colors.surface.900'),
              fontWeight: '600',
            },
            h3: {
              color: theme('colors.surface.900'),
              fontWeight: '600',
            },
            h4: {
              color: theme('colors.surface.900'),
              fontWeight: '600',
            },
            blockquote: {
              color: theme('colors.surface.600'),
              borderLeftColor: theme('colors.surface.200'),
            },
            'ul > li::before': {
              backgroundColor: theme('colors.surface.300'),
            },
            'ol > li::before': {
              color: theme('colors.surface.500'),
            },
            code: {
              color: theme('colors.accent.600'),
              backgroundColor: theme('colors.accent.50'),
              borderRadius: theme('borderRadius.md'),
              padding: theme('spacing.1'),
            },
            pre: {
              backgroundColor: theme('colors.surface.800'),
              color: theme('colors.surface.50'),
            },
            hr: {
              borderColor: theme('colors.surface.200'),
            },
            strong: {
              color: theme('colors.surface.900'),
              fontWeight: '600',
            },
            thead: {
              color: theme('colors.surface.900'),
              fontWeight: '600',
              borderBottomColor: theme('colors.surface.200'),
            },
            'tbody tr': {
              borderBottomColor: theme('colors.surface.200'),
            },
          },
        },
        dark: {
          css: {
            color: theme('colors.surface.300'),
            a: {
              color: theme('colors.primary.400'),
              '&:hover': {
                color: theme('colors.primary.300'),
              },
            },
            h1: {
              color: theme('colors.surface.50'),
            },
            h2: {
              color: theme('colors.surface.50'),
            },
            h3: {
              color: theme('colors.surface.50'),
            },
            h4: {
              color: theme('colors.surface.50'),
            },
            blockquote: {
              color: theme('colors.surface.400'),
              borderLeftColor: theme('colors.surface.700'),
            },
            'ul > li::before': {
              backgroundColor: theme('colors.surface.600'),
            },
            'ol > li::before': {
              color: theme('colors.surface.400'),
            },
            code: {
              color: theme('colors.accent.400'),
              backgroundColor: theme('colors.surface.800'),
            },
            pre: {
              backgroundColor: theme('colors.surface.900'),
              color: theme('colors.surface.50'),
            },
            hr: {
              borderColor: theme('colors.surface.700'),
            },
            strong: {
              color: theme('colors.surface.50'),
            },
            thead: {
              color: theme('colors.surface.50'),
              borderBottomColor: theme('colors.surface.700'),
            },
            'tbody tr': {
              borderBottomColor: theme('colors.surface.700'),
            },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}