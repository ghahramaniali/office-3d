---
name: "GitHub Company — Workplace 3D Ops"
description: "Calm, architectural internal operations design system for شرکت گیتهاب / GitHub Company's two-floor 3D office explorer and smart device controller."
---

## Overview

**شرکت گیتهاب (GitHub Company)** is an internal workplace operations tool for exploring a two-floor office in interactive 3D and controlling mapped smart devices. The visual direction is calm, precise, and slightly architectural: a crisp light UI (`#F7F9FC` / `#FFFFFF`) paired with a deep navy/slate 3D viewport (`#0D1117`) and translucent glass overlays.

- **Audience:** Staff users (exploring assigned floors and operating devices) and Admins / Main Admin (mapping 3D meshes to devices and managing user floor access).
- **Directionality:** Default **Persian (`dir="rtl"`)** with **English (`dir="ltr"`)** support. Emails, serial numbers, mesh IDs, and device IDs always render in `dir="ltr"` with monospace typography.
- **Brand Mark:** A stylized lotus / fan of 4 overlapping petals with a thick white outline (`#5B2C8B`, `#2AA7C9`, `#3CB44A`, `#F0B429`), used in the header, landing page, and login screen. Never replace with an Octocat.
- **Do's and Don'ts:**
  - Do keep the 3D viewport as the hero; float control panels over it with translucent glass surfaces rather than replacing it with a generic dashboard.
  - Do pair every status indicator (online/offline, on/off) with explicit text labels and icons—never rely on color alone.
  - Don't add marketing SaaS tropes, analytics charts, chat, billing, or neon cyber aesthetics.
  - Don't expose admin controls (Edit mode, Users page) to standard staff users.

## Colors

The palette anchors on GitHub Company's operational green (`#238636`) and accent teal (`#2AA7C9`), grounded by deep architectural navy (`#10233F` / `#0D1117`) and cool slate borders (`#D5E2EF`). The app header uses a green-to-teal gradient (`#238636` to `#2AA7C9` or `#00677F` for crisp white text contrast).

```yaml
colors:
  primary: "#238636"
  on-primary: "#FFFFFF"
  primary-hover: "#2DA44E"
  primary-light: "#3FB950"
  primary-container: "#E9F4E3"
  on-primary-container: "#00390E"
  accent-teal: "#2AA7C9"
  on-accent-teal: "#001F28"
  secondary: "#00677F"
  on-secondary: "#FFFFFF"
  secondary-container: "#DDF5FF"
  on-secondary-container: "#003543"
  navy: "#10233F"
  on-navy: "#FFFFFF"
  navy-deep: "#0D1117"
  on-navy-deep: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#0D1117"
  surface-page: "#F7F9FC"
  on-surface-page: "#0D1117"
  surface-container: "#F1F5F9"
  on-surface-container: "#24364D"
  text-secondary: "#24364D"
  text-muted: "#475569"
  outline: "#D5E2EF"
  outline-strong: "#9AACCF"
  error: "#B42318"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#690001"
  success: "#238636"
  on-success: "#FFFFFF"
  success-container: "#E9F4E3"
  on-success-container: "#00390E"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#451A03"
  viewport-bg: "#0D1117"
  on-viewport: "#F7F9FC"
  petal-purple: "#5B2C8B"
  petal-cyan: "#2AA7C9"
  petal-green: "#3CB44A"
  petal-gold: "#F0B429"
```

## Typography

**Vazirmatn** (hosted on Google Fonts, substituting for Kalameh) serves as the primary Persian geometric sans-serif for headlines and body copy, paired with **Instrument Sans** for English/Latin UI text and **Source Code Pro** for LTR technical identifiers (emails, serial numbers, mesh IDs, device IDs).

```yaml
typography:
  display-lg:
    fontFamily: "Vazirmatn"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 58px
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Vazirmatn"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Vazirmatn"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Vazirmatn"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Vazirmatn"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Vazirmatn"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Vazirmatn"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Vazirmatn"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Vazirmatn"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Vazirmatn"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  latin-label:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first **1440px** max-width container for public and admin pages, with generous whitespace on Landing and Login, and compact, scannable operational density on Users and device panels. The 3D floor viewer occupies the full viewport below the 64px top app bar, with floating panels inset 24px from edges. Built on a strict 8px spacing scale (4px half-step).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Surfaces use crisp `1px` borders (`#D5E2EF`) paired with soft navy-tinted ambient shadows (`rgba(16, 35, 63, 0.08)` for cards, `rgba(13, 17, 23, 0.16)` for floating modals and drawers). Inside the dark 3D viewport, control panels and HUD badges use translucent frosted glass (`bg-surface/95 backdrop-blur-md` or dark glass `bg-navy-deep/80 backdrop-blur-md`) so the 3D office remains visible beneath.

## Shapes

Architectural, slightly softened geometry with `10px` to `16px` corner radii across cards, inputs, panels, and buttons, and full pills (`9999px`) for status chips and segmented controls.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and purposeful. Interactive state changes (toggles, buttons, mesh highlights) resolve within 120ms, while drawers, modals, and floor-stack lifts decelerate smoothly over 220ms. Animate `transform`, `opacity`, and color only.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, operational, direct, and respectful. No marketing buzzwords or exclamation marks.
- **Language & Script:** Primary UI in natural Persian (`dir="rtl"`) with Persian numerals (`۰–۹`). Technical identifiers (emails, serial numbers like `LIGHT-001`, mesh IDs, device IDs) stay in English `dir="ltr"` with `Source Code Pro`.
- **Action Labels:** Clear verb-noun phrases («ورود به صفحه مدیریت», «روشن کردن», «ذخیره اتصال», «افزودن کاربر»).
- **States:** Every empty, loading, error, and offline state states what happened clearly and offers a concrete recovery action where applicable.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
