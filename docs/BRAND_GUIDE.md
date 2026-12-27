# Tigomara — Brand Identity & Logo Asset Guide

## Concept: "Vaulted T-Coin & Rising Arch"
An original, minimal geometric fintech emblem representing:
- Rounded vaulted coin bezel (**trust, protection, savings**)
- Open inner coin arc (**continuous purposeful flow & growth**)
- Upward-swept crossbar forming a stylized **T** (**Tigomara**)
- Gathering lower arcs inspired by *"tigom"* (**setting money aside**)
- Apex peso/star dot (**goal achievement**)

## Official Color Palette
| Token | Hex | Usage |
|---|---|---|
| Obsidian Charcoal | `#111215` | Primary dark background, app icon bg |
| Surface Slate | `#181A1F` | Cards, panels, navigation |
| Border Charcoal | `#2D313B` | Subtle dividers & inputs |
| Champagne Gold | `#D4AF63` | Primary brand accent & CTA |
| Gold Highlight | `#E6C983` | Highlights & active states |
| Muted Bronze | `#8C6A3E` | Secondary accents & borders |
| Warm Ivory | `#FAF8F4` | Primary text on dark, light-mode bg |
| Neutral Slate | `#6B707C` | Secondary labels & metadata |

## Deliverables (`assets/branding/`)
- Editable Vector SVGs: `logo-symbol.svg`, `logo-primary-dark.svg`, `logo-primary-light.svg`, `logo-monochrome-dark.svg`, `logo-monochrome-light.svg`, `favicon.svg`, `android-adaptive-foreground.svg`, `android-adaptive-monochrome.svg`.
- Generated Production PNG/ICO (`assets/branding/png/`):
  - `logo-primary-transparent.png`, `logo-primary-dark-transparent.png`, `logo-light-bg.png`, `logo-dark-bg.png`, `logo-monochrome.png`, `logo-symbol-transparent.png`
  - `icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`
  - `favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico`, `apple-touch-icon.png`, `pwa-icon-192.png`, `pwa-icon-512.png`, `pwa-icon-maskable-512.png`
- Regenerate anytime: `npm.cmd run branding:generate`
