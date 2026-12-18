---
name: "MiniVault"
description: "An agile, tactile studio-light design system for tracking personal wargaming miniature collections, painting progress, and hobby sessions."
---

## Overview

MiniVault is a personal wargaming miniature database built for fast, enjoyable hobby tracking. Rather than feeling like a dry enterprise spreadsheet or a heavy dark-mode sci-fi HUD, it adopts a **Crisp Studio Workbench** aesthetic: bright studio-white surfaces, lively emerald and marigold accents, soft rounded cards, and tactile pill controls. The interface is agile for quick data entry and glanceable progress checks, celebrating every painted squad and hobby session with clear visual energy.

## Colors

The palette pairs a vibrant **Studio Emerald** primary with a warm **Marigold** secondary and **Cobalt** tertiary, grounded on crisp studio-white surfaces (`#F8F9FF` / `#FFFFFF`). Five dedicated painting-state color roles (`unbuilt`, `primed`, `wip`, `battle-ready`, `parade-ready`) provide immediate semantic clarity across tables, status pills, and pie charts.

- **Primary:** Studio Emerald for primary actions, active navigation states, and completed progress highlights.
- **Secondary:** Marigold for active work-in-progress highlights, quick-log accents, and hobby energy.
- **Painting States:** Dedicated semantic containers (`unbuilt`, `primed`, `wip`, `battle-ready`, `parade-ready`) always paired with their `on-*-container` text tokens for WCAG AA legibility.

```yaml
colors:
  light:
    primary: "#005D42"
    on-primary: "#FFFFFF"
    primary-container: "#047857"
    on-primary-container: "#9FFDD3"
    secondary: "#904D00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FE932C"
    on-secondary-container: "#663500"
    tertiary: "#005683"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#006FA8"
    on-tertiary-container: "#DBECFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F9FF"
    on-background: "#0B1C30"
    surface: "#F8F9FF"
    surface-dim: "#CBDBF5"
    surface-bright: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E5EEFF"
    surface-container-high: "#DCE9FF"
    surface-container-highest: "#D3E4FE"
    on-surface: "#0B1C30"
    surface-variant: "#D9E5DD"
    on-surface-variant: "#3E4943"
    outline: "#6E7A73"
    outline-variant: "#BDC9C1"
    inverse-surface: "#213145"
    inverse-on-surface: "#EAF1FF"
    inverse-primary: "#7BD8B1"
    unbuilt: "#0061A3"
    on-unbuilt: "#FFFFFF"
    unbuilt-container: "#D1E4FF"
    on-unbuilt-container: "#001D36"
    primed: "#1360A5"
    on-primed: "#FFFFFF"
    primed-container: "#D3E4FF"
    on-primed-container: "#001C38"
    wip: "#904D00"
    on-wip: "#FFFFFF"
    wip-container: "#FFDCC3"
    on-wip-container: "#2F1500"
    battle-ready: "#006C4E"
    on-battle-ready: "#FFFFFF"
    battle-ready-container: "#87F8C9"
    on-battle-ready-container: "#002115"
    parade-ready: "#732EE4"
    on-parade-ready: "#FFFFFF"
    parade-ready-container: "#EADDFF"
    on-parade-ready-container: "#25005A"
  dark:
    primary: "#7BD8B1"
    on-primary: "#003827"
    primary-container: "#047857"
    on-primary-container: "#9FFDD3"
    secondary: "#FFB77D"
    on-secondary: "#4D2600"
    secondary-container: "#D97707"
    on-secondary-container: "#3C1C00"
    tertiary: "#93CCFF"
    on-tertiary: "#003351"
    tertiary-container: "#006FA8"
    on-tertiary-container: "#DBECFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#031427"
    on-background: "#D3E4FE"
    surface: "#031427"
    surface-dim: "#031427"
    surface-bright: "#2A3A4F"
    surface-container-lowest: "#000F21"
    surface-container-low: "#0B1C30"
    surface-container: "#102034"
    surface-container-high: "#1B2B3F"
    surface-container-highest: "#26364A"
    on-surface: "#D3E4FE"
    surface-variant: "#3E4943"
    on-surface-variant: "#BDC9C1"
    outline: "#88938C"
    outline-variant: "#3E4943"
    inverse-surface: "#D3E4FE"
    inverse-on-surface: "#213145"
    inverse-primary: "#006C4E"
    unbuilt: "#9ECAFF"
    on-unbuilt: "#003258"
    unbuilt-container: "#00497D"
    on-unbuilt-container: "#D1E4FF"
    primed: "#A2C9FF"
    on-primed: "#00315B"
    primed-container: "#004881"
    on-primed-container: "#D3E4FF"
    wip: "#FFB77D"
    on-wip: "#4D2600"
    wip-container: "#6E3900"
    on-wip-container: "#FFDCC3"
    battle-ready: "#6ADBAE"
    on-battle-ready: "#003827"
    battle-ready-container: "#00513A"
    on-battle-ready-container: "#87F8C9"
    parade-ready: "#D2BBFF"
    on-parade-ready: "#3F008E"
    parade-ready-container: "#5A00C6"
    on-parade-ready-container: "#EADDFF"
```

## Typography

A crisp, expressive pairing: **Space Grotesk** brings geometric character to page titles, card headers, and KPI figures; **Geist** handles UI copy, table rows, and navigation with clean legibility; **Geist Mono** renders tabular miniature counts, percentages, and session durations.

```yaml
typography:
  display-md:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first 12-column fluid grid capped at `max-w-7xl` (`1280px`) with generous outer margins and a clean 4px/8px rhythm. Top navigation bar + compact KPI summary strip, followed by an asymmetric 2-column main grid (Game DB Statistics table on the left, Painting Status Pie Chart on the right) and a full-width Latest Painting Sessions table below.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 32px
```

## Elevation & Depth

Cards sit on `light-surface-container-lowest` (`#FFFFFF`) over the `light-surface` (`#F8F9FF`) studio canvas, separated by soft, diffused ambient shadows (`shadow-sm` / `shadow-md`) and subtle `light-outline-variant` hairline borders (`1px`). Nested elements inside cards step gently to `light-surface-container-low` (`#EFF4FF`) without heavy drop shadows or dark outlines.

## Shapes

Soft, approachable geometry: 20px (`rounded-lg`) on floating dashboard cards, 12px (`rounded-md`) on inner table containers and inputs, and full pills (`rounded-full`) on action buttons, filter tabs, and painting-status badges.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, lightweight feedback so logging sessions and switching game views feels immediate. Hover states and tab switches settle in 120ms; panel transitions decelerate smoothly over 220ms.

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
```

## Voice & Content Strategy

Friendly, direct, and hobby-fluent. Use sentence case for headings and labels ("Latest painting sessions", "Game miniature statistics"). Use concrete wargaming terminology (*Game*, *Faction*, *Unit*, *Minis*, *Painting Status*: *Unbuilt*, *Primed*, *WIP*, *Battle Ready*, *Parade Ready*). Action buttons start with crisp verbs ("Log Session", "Add Mini", "View Factions"). Keep numbers tabular and scannable (`142 / 210`, `68%`, `2h 15m`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
