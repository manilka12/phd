export default {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                background: "#070A12",
                surface: "#0F172A",
                "surface-soft": "#111827",
                border: "#1F2937",
                "text-primary": "#F8FAFC",
                "text-secondary": "#94A3B8",
                "accent-blue": "#38BDF8",
                "accent-green": "#22C55E",
                "accent-purple": "#A855F7",
                "accent-orange": "#F59E0B",
                "accent-red": "#EF4444",
                "accent-cyan": "#06B6D4",
                "accent-pink": "#EC4899",
            },
            boxShadow: {
                glow: "0 0 32px rgba(56, 189, 248, 0.12)",
            },
            fontFamily: {
                sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
            },
        },
    },
    plugins: [],
};
