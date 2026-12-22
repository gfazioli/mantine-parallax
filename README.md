# Mantine Parallax Component

<img alt="Mantine Parallax" src="https://mantine-extensions.vercel.app/images/mantine-parallax.jpeg" />

<div align="center">

  [![Latest Stable Version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-parallax?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-parallax)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-parallax?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-parallax)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-parallax?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-parallax)
  [![License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-parallax?style=for-the-badge)](https://github.com/gfazioli/mantine-parallax/blob/master/LICENSE)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)  

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-parallax.svg" width="880" alt="mantine-parallax at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Parallax](https://gfazioli.github.io/mantine-parallax/) provides a flexible way to create rich, interactive motion effects for UI elements, ranging from the classic Apple TV card tilt to custom 3D transformations. 

Through props like perspective, initialPerspective, rotation (X/Y/Z), skew (X/Y), and lightEffect/lightOverlay, you can fine-tune both the visual depth and the response to user hover. It also offers guardrails—setting disabled or using large initialPerspective values (≥ 10000) effectively turns off perspective—to maintain control over extreme configurations. 

Beyond hover, Parallax integrates with scroll-driven interactions by feeding values from useWindowScroll to initial transformation props, enabling dynamic transitions tied to page position. For layered scenes, backgroundParallax and backgroundParallaxThreshold add independent parallax to backgrounds, making it simple to create immersive cards, banners, and panels that feel responsive and dimensional while remaining straightforward to integrate and style via the provided CSS layers.

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-parallax/) → [Youtube Video](https://www.youtube.com/playlist?list=PL85tTROKkZrWyqCcmNCdWajpx05-cTal4) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Video tutorial

[![Add a 3D tilt card to your page | Mantine Extensions Tutorial 10](https://i.ytimg.com/vi/rxMm0lDQXyY/maxresdefault.jpg)](https://www.youtube.com/watch?v=rxMm0lDQXyY)

**Add a 3D tilt card to your page** (2:03): install Parallax and wrap a Mantine Card, split its picture into layers with shift and float the words above it with z, add a glare and a shadow that follow the tilt, let it spring back to rest with springEffect, and set touchAction to pan-y so a swipe that starts on the card still scrolls the page. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- **3D tilt**: the card turns toward the pointer; `threshold` sets the full swing, `maxRotation` clamps it, `perspective` takes px or any CSS value, `hoverScale` zooms while active
- **Follow the pointer across the page**: `trackWindow`, measured against the card or, with `'viewport'`, against half the viewport
- **Layers**: `Parallax.Layer` with `depth`, `shift` for a bounded travel and `z` to float above the card
- **Glare**: `glareType` band, spot or sheen; spot and sheen move on the compositor and restyle through the `glare` selector
- **Light**: a radial or linear gradient that follows the pointer, redrawn or moved on the compositor with `lightMotion="transform"`, optionally hidden at rest
- **Dynamic shadow**: a shadow that moves against the rotation, or an elevation shadow with `shadowElevation` that reads in both color schemes
- **Spring physics**: a damped spring instead of CSS transitions, with `springStiffness` and `springDamping`
- **Transitions**: separate durations for the return (`transitionDuration`), the moves (`hoverTransitionDuration`) and the first move (`enterTransitionDuration`)
- **Touch, gyroscope and keyboard**: finger drag with `touchAction` for scrollable grids, device orientation with the iOS permission, arrow keys with a configurable accessible name
- **Resting pose and skew**: initial rotation, skew and perspective, also driven from scroll
- **Background parallax**: a background image that shifts as the card tilts
- **Headless hook**: `useParallax` brings the same input model to your own markup
- **Live CSS variables**: pointer position, rotation ratios and `data-active` on the card, for CSS that follows the tilt
- **Styles API**: `wrapper`, `root`, `content`, `light`, `glare` and `layer` selectors, `attributes`, CSS variables and data attributes
- **Accessibility**: `onHoverChange` from the untilted wrapper, `prefers-reduced-motion` respected, with an opt-in `reducedMotionFeedback` that answers without moving

## Installation

```sh
npm install @gfazioli/mantine-parallax
```
or 

```sh
yarn add @gfazioli/mantine-parallax
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-parallax/styles.css';
```

## Usage

```tsx
import { Parallax } from '@gfazioli/mantine-parallax';
import { Paper, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Parallax w={320}>
      <Paper shadow="md" radius="lg" p="xl" withBorder>
        <Title order={3}>Parallax</Title>
        <Text c="dimmed" mt="xs">
          The card tilts toward the pointer. Hover it to see the effect.
        </Text>
      </Paper>
    </Parallax>
  );
}
```
## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
