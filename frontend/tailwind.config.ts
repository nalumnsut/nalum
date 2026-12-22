import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: {
				DEFAULT: '16px',
				md: '32px',
			},
			screens: {
				'2xl': '1440px'
			}
		},
		extend: {
			fontFamily: {
				// "Academic Prestige" uses Hanken Grotesk across every role.
				// Driven by --font-sans so the dashboard theme can swap the face.
				sans: ["var(--font-sans)", "Hanken Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
				// Retained for the public marketing pages until they are migrated.
				display: ["Montserrat", "ui-sans-serif", "system-ui", "sans-serif"],
				serif: ["Lora", "ui-serif", "Georgia", "serif"],
			},
			// Semantic type scale from design.md. Mobile headline pairs with its
			// desktop counterpart: text-headline-lg-mobile md:text-headline-lg
			// Semantic type scale from design.md, driven by CSS variables so the
			// dashboard theme (.theme-graphite in index.css) can tighten it without
			// touching the public pages. The fallback is the original value.
			fontSize: {
				"headline-xl": ["var(--fs-headline-xl, 36px)", { lineHeight: "var(--lh-headline-xl, 44px)", letterSpacing: "-0.02em", fontWeight: "700" }],
				"headline-lg": ["var(--fs-headline-lg, 28px)", { lineHeight: "var(--lh-headline-lg, 36px)", letterSpacing: "-0.01em", fontWeight: "600" }],
				"headline-lg-mobile": ["var(--fs-headline-lg-mobile, 24px)", { lineHeight: "var(--lh-headline-lg-mobile, 32px)", letterSpacing: "-0.01em", fontWeight: "600" }],
				"headline-md": ["var(--fs-headline-md, 20px)", { lineHeight: "var(--lh-headline-md, 28px)", fontWeight: "600" }],
				"body-lg": ["var(--fs-body-lg, 18px)", { lineHeight: "var(--lh-body-lg, 28px)", fontWeight: "400" }],
				"body-md": ["var(--fs-body-md, 16px)", { lineHeight: "var(--lh-body-md, 24px)", fontWeight: "400" }],
				"body-sm": ["var(--fs-body-sm, 14px)", { lineHeight: "var(--lh-body-sm, 20px)", fontWeight: "400" }],
				"label-md": ["var(--fs-label-md, 14px)", { lineHeight: "16px", letterSpacing: "0.02em", fontWeight: "600" }],
				"label-sm": ["var(--fs-label-sm, 12px)", { lineHeight: "14px", fontWeight: "500" }],
				// Tailwind's own steps, variable-driven for the same reason.
				base: ["var(--fs-base, 1rem)", { lineHeight: "var(--lh-base, 1.5rem)" }],
				lg: ["var(--fs-lg, 1.125rem)", { lineHeight: "var(--lh-lg, 1.75rem)" }],
				xl: ["var(--fs-xl, 1.25rem)", { lineHeight: "var(--lh-xl, 1.75rem)" }],
				"2xl": ["var(--fs-2xl, 1.5rem)", { lineHeight: "var(--lh-2xl, 2rem)" }],
				"3xl": ["var(--fs-3xl, 1.875rem)", { lineHeight: "var(--lh-3xl, 2.25rem)" }],
			},
			maxWidth: {
				content: "var(--content-max)",
			},
			spacing: {
				gutter: "var(--gutter)",
				margin: "var(--page-margin)",
			},
			boxShadow: {
				// Level 1: cards. Level 2: dropdowns and modals.
				card: "var(--elevation-1)",
				overlay: "var(--elevation-2)",
			},
			colors: {
				"nsut-maroon": "#C00404",
				"nsut-yellow": "#FFD700",
				"nsut-beige": "#F5F5DC",
				border: "hsl(var(--border))",
				input: "hsl(var(--input))",
				ring: "hsl(var(--ring))",
				background: "hsl(var(--background))",
				foreground: "hsl(var(--foreground))",
				primary: {
					DEFAULT: "hsl(var(--primary))",
					foreground: "hsl(var(--primary-foreground))",
				},
				secondary: {
					DEFAULT: "hsl(var(--secondary))",
					foreground: "hsl(var(--secondary-foreground))",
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
				// --- Academic Prestige extended roles ---
				// Graphite dashboard: the accent that marks active / new.
				vermilion: {
					DEFAULT: "hsl(var(--vermilion, 9 71% 48%))",
					foreground: "hsl(var(--vermilion-foreground, 0 0% 100%))",
				},
				"primary-hover": "hsl(var(--primary-hover))",
				"primary-active": "hsl(var(--primary-active))",
				"primary-subtle": {
					DEFAULT: "hsl(var(--primary-subtle))",
					foreground: "hsl(var(--primary-subtle-foreground))",
				},
				// Structural slate for secondary text, icons and borders.
				// NOT named `slate` — that would shadow Tailwind's built-in scale.
				ink: "hsl(var(--slate))",
				tertiary: {
					DEFAULT: "hsl(var(--tertiary))",
					foreground: "hsl(var(--tertiary-foreground))",
				},
				success: {
					DEFAULT: "hsl(var(--success))",
					foreground: "hsl(var(--success-foreground))",
					subtle: "hsl(var(--success-subtle))",
				},
				warning: {
					DEFAULT: "hsl(var(--warning))",
					foreground: "hsl(var(--warning-foreground))",
					subtle: "hsl(var(--warning-subtle))",
				},
				surface: {
					DEFAULT: "hsl(var(--surface))",
					lowest: "hsl(var(--surface-lowest))",
					low: "hsl(var(--surface-low))",
					container: "hsl(var(--surface-container))",
					"container-high": "hsl(var(--surface-container-high))",
					"container-highest": "hsl(var(--surface-container-highest))",
					inverse: "hsl(var(--inverse-surface))",
					"inverse-foreground": "hsl(var(--inverse-foreground))",
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			// Shape language from design.md: 8px for buttons/inputs, 16px for
			// dashboard cards and major containers, pill for chips.
			// `lg` stays at --radius (0.5rem) so the existing shadcn components
			// keep their current shape; containers opt in via `rounded-card`.
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				card: '1rem',
				sheet: '1.75rem',
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
	// Optimize for production
	future: {
		hoverOnlyWhenSupported: true,
	},
	// Better purging - remove unused CSS
	safelist: [
		// Only safelist classes that are dynamically generated
		{
			pattern: /^(bg|text|border)-(nsut-maroon|nsut-yellow|nsut-beige)$/,
		},
	],
} satisfies Config;
