---
version: beta
name: SEO
description: >-
  This app's own brand layer over the Clawnify apps design system. The
  platform's DESIGN.md is the source of truth for everything not named here
  (white surfaces, ink text, the ink primary button, status and category
  roles, type scale, radii, edges, the shell and its 40px toolbar). This file
  only records what is specific to this app, so a later build keeps it.

colors:
  # The app's accent hue is Clawnify coral. It marks identity and location
  # (the brand row glyph), never the primary button, which is ink.
  accent: "#DF3656"
  accent-hover: "#BD2C47"
  accent-tint: "#F9EDED"
  accent-text: "#892F3B"
  accent-dark: "#E4415D"
  accent-hover-dark: "#EF7D87"
  accent-tint-dark: "#3B1C1E"
  accent-text-dark: "#E6B6B8"
---

# SEO: brand layer

## What this app decides

- **Accent**: Clawnify coral, as above. Everything else (canvas, ink, the one
  ink action per screen, status badges, chips, cards edged by an inset ring,
  28px buttons at 8px corners) is the platform default and lives in
  `src/client/styles.css` as tokens. Change a value there, never in a
  component.
- **Shell**: the navigation is `<AppNav>` from `@clawnify/app/client`, drawn by
  the SDK when the app is opened directly and by the Clawnify dashboard when
  embedded. Its items follow the content pipeline in order (Research, Produce,
  Publish, Measure, Optimize); Produce is the home screen, opened from the app
  name. Every page opens with the 40px toolbar (`Toolbar` in
  `src/client/components/ui.tsx`): the title in 14px / 600, actions at the
  right.
- **Readiness**: AI generation and WordPress show as one pill in the toolbar,
  an icon each, dimmed when not ready and a green dot once both are. It is
  hidden inside the Clawnify dashboard, whose own top bar shows the app's
  integrations.
- **Articles**: status is a badge (draft, scheduled, published, failed);
  keywords, intent and suggestion types are gray chips. Generated article HTML
  renders as prose, never inside a second card.
