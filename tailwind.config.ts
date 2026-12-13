import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#BFA36A",
          foreground: "#0B0B0C",
        },
        secondary: {
          DEFAULT: "#C7C7C7",
          foreground: "#0B0B0C",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        // The shop reads in one text face, the brand's own, loaded in
        // app/layout.tsx. `sans` is what body text and every `font-sans`
        // class resolve to, so pointing it at Poppins is what carries the home
        // page's typography across the rest of the site in one move rather
        // than in a hundred class names.
        sans: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
        // The same face under its own name. Pages written before `sans` meant
        // Poppins ask for it this way, and both now resolve to one font, so
        // nothing has to be rewritten for them to agree.
        poppins: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      // The page loader's bar — see components/ui/page-loader.tsx.
      keyframes: {
        "line-loader": {
          "0%": { transform: "translateX(-100%)" },
          "65%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "line-loader": "line-loader 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config

