/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0f0f0f',
                surface: '#1a1a1a',
                'surface-2': '#242424',
                border: '#2a2a2a',
                purple: {
                    DEFAULT: '#7c3aed',
                    light: '#9d5cf5',
                    dark: '#5b21b6',
                    glow: 'rgba(124, 58, 237, 0.3)',
                },
                green: {
                    DEFAULT: '#22c55e',
                    light: '#4ade80',
                    dark: '#16a34a',
                    glow: 'rgba(34, 197, 94, 0.3)',
                },
                text: {
                    primary: '#f8f8f8',
                    secondary: '#a0a0a0',
                    muted: '#666666',
                },
            },
            fontFamily: {
                poppins: ['Poppins', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
            },
            backgroundImage: {
                'hero-gradient': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124, 58, 237, 0.25), transparent)',
                'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                'purple-gradient': 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)',
                'green-gradient': 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                'slide-down': 'slideDown 0.4s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'spin-slow': 'spin 2s linear infinite',
                'glow-pulse': 'glowPulse 2s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(24px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideDown: {
                    '0%': { opacity: '0', transform: 'translateY(-16px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                glowPulse: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.4)' },
                    '50%': { boxShadow: '0 0 40px rgba(124, 58, 237, 0.7)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
        },
    },
    plugins: [],
}
