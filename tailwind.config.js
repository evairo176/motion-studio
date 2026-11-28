export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--zy-canvas)",
        chrome: "var(--zy-chrome)",
        panel: "var(--zy-panel)",
        elev: "var(--zy-elev)",
        hair: "var(--zy-hair)",
        ink: "var(--zy-ink)",
        mute: "var(--zy-mute)",
        micro: "var(--zy-micro)",
        blue: "var(--zy-blue)",
        cyan: "var(--zy-cyan)",
        ok: "var(--zy-ok)",
        amber: "var(--zy-amber)",
        bad: "var(--zy-bad)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      keyframes: {
        denyut: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.86)" },
        },
        naik: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        denyut: "denyut 1.8s ease-in-out infinite",
        naik: "naik 260ms ease-out both",
      },
    },
  },
  plugins: [],
};
