# CLAUDE.md

## Project
`@gfazioli/mantine-parallax` -- an interactive parallax/3D tilt effect component for Mantine 9 (Apple TV card style), supporting hover-driven rotation, background parallax, content parallax layers, light effects, scroll-driven transforms, gyroscope input, and keyboard control.

## Commands
| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API, always run `yarn clean && yarn build` before `yarn test`.

## Architecture

### Workspace Layout
Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)
- `use-parallax.ts` -- the headless hook `useParallax` (exported, since 4.1.0): every input (pointer, touch, keys, gyroscope, `trackWindow`), the spring and the callbacks. It binds **native** listeners through a ref callback (node in state, handlers in a ref that always holds the latest closure), so it works on any element, and returns `{ ref, rotateX, rotateY, isActive, isPointerOver, source, pointerX, pointerY, reducedMotion }`.
- `Parallax.tsx` -- main component using `polymorphicFactory`; it renders from `useParallaxEngine` (the hook's internal engine), which leaves the keys to an `onKeyDown` prop on the wrapper, so a child or an ancestor that stops a key behaves as in 4.0; keys from a portal (target outside the wrapper) are ignored. The public `useParallax` reads keys natively on the element's root node (document or shadow root), skipping a key whose propagation was stopped (`cancelBubble`). Selectors: `wrapper` (untilted, receives input, focusable with `keyboardEnabled`), `root` (the tilting card), `content`, `light`, `glare`, `layer`. Static styles live in the CSS module, except the light and glare overlays' geometry, inline as in 4.0 so they work with `unstyled`; otherwise only live values are inline (transform, `--parallax-pointer-x/-y`, `--parallax-ratio-x/-y`, `--parallax-move-duration`), and `boxShadow`/`background*` are set inline only when an effect needs them, so `style`, `styles.root` and theme styles keep those keys. `Parallax.varsResolver` and `namespace Parallax` types as in core.
- `ParallaxLayer.tsx` -- compound factory (`Parallax.Layer`, selector `layer`) with `depth`, `shift` (Tilt's meaning, clamped) and `z` (`translateZ`; any `z` switches `content` to `preserve-3d`). Consumes `ParallaxContext`.
- `ParallaxContext.ts` -- rotation, transitions, `edgeAngle`, `getStyles` and `registerZLayer` for `Parallax.Layer`.
- `Parallax.module.css` -- CSS modules (hashed with `hash-css-selector` via `me` prefix). The compositor paths (`lightMotion="transform"`, `glareType` spot/sheen) move an oversized `::before` with `translate`, never repaint a gradient.
- `test-utils.ts` -- test helpers (excluded from the build): `getBoxes`, `stubRect`, `installFrameQueue`, `mockReducedMotion`, `installDeviceOrientation`, `installTransitions`, `switchableReducedMotion`, `renderStable`.
- `index.ts` -- public exports: `Parallax`, `ParallaxLayer`, `ParallaxProvider`, `useParallaxContext`, `useParallax` + all types.

### Build Pipeline
Rollup bundles to dual ESM/CJS with `'use client'` banner. CSS modules hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS split into `styles.css` and `styles.layer.css`.

## Component Details

### Polymorphic Factory Pattern
Uses Mantine's `polymorphicFactory` -- accepts a `component` prop for custom root elements and forwards refs. Props interface split: `ParallaxBaseProps` (parallax-specific) + `BoxProps` + `StylesApiProps` = `ParallaxProps`.

### Double-Box Structure
The component wraps content in a double-Box structure: the outer Box (`wrapper` selector) captures mouse/touch/keyboard events and never tilts, so `onHoverChange` reports a steady hover; the inner Box applies transforms via `getStyles('root')`. Handlers passed to `Parallax` itself land on the tilting card.

### Layers and containing blocks
`Parallax.Layer` always carries a transform, so it is the containing block of its absolutely positioned children, and a Layer is a static block as tall as its content: a child with `position: absolute; inset: 0` gets height 0. To fill the card, position the Layer itself (`pos="absolute" inset={0}`). A `z` layer pops out of the card and cannot be clipped by it.

### Perspective
Perspective values >= 10000 are treated as `'none'` (effectively disabling perspective). Strings (`'800px'`, `'50rem'`, `'none'`) pass through.

### Touch and Input Support
- Touch enabled by default (`touchEnabled` prop). Outer Box sets `touch-action` from `touchAction` (`'none'` by default; `'pan-y'` lets a page scroll through a grid of cards).
- `keyboardEnabled` adds `tabIndex={0}`, `role="group"`, `aria-roledescription`, and `aria-label` to the outer Box. Arrow keys control tilt, Escape resets. Works with `springEffect` for bouncy keyboard-driven movement.

### Gyroscope / DeviceOrientation API
`gyroscopeEnabled` prop uses the DeviceOrientation API for tilt control. Not available in all browsers. On iOS 13+, permission is requested on first user interaction (tap/click) via `DeviceOrientationEvent.requestPermission()`. The component handles the async permission flow transparently. While the sensor drives the card, a leave (mouse, focus, window) goes through `leave()`, which gives the card back to the last reading: the sensor activates it only once, and a tap elsewhere sends a phone's card a `mouseleave`.

### Spring Effect
`springEffect` enables a physics-based spring animation for smooth return-to-center and keyboard-driven movement.

### Transitions in Safari
Safari resolves a new transition's start time on its first frame, so one retargeted on every frame never advances (#49): `startPendingTransitions` in `use-parallax.ts` starts them after each move, in WebKit only (by hand it costs Chromium frames with many cards). Safari also interpolates gradients, so no `background` transition may be active while a gradient follows the pointer. jsdom sees neither: check a change to the transitions in Safari itself, with the workspace's `scripts/engine-probe/safari/`.

### Content Parallax
- `contentParallax` (legacy) uses `React.Children.map` + `cloneElement` to inject per-child transform styles based on child index. Does not work with Fragment or non-element children.
- `Parallax.Layer` (preferred) uses React Context to read rotation/transition state -- no `cloneElement` needed. The `depth` prop controls parallax intensity per layer.

### Reduced Motion
`prefers-reduced-motion` is respected: all transitions and hover/touch effects are disabled when the OS setting is active (via `useMediaQuery`). `reducedMotionFeedback` keeps a still response instead (shadow, a fixed light and glare), never a tilt.

### Background Image
`backgroundPosition` is only set when `backgroundImage` is provided, to avoid React 19 shorthand/longhand CSS conflicts with Mantine's `bg` prop.

## Testing
Jest with `jsdom`, `esbuild-jest` transform, CSS mocked via `identity-obj-proxy`. Tests use `@mantine-tests/core` render helper. Test files: `Parallax.test.tsx` (the 4.0 behaviour), `Parallax.features.test.tsx` (one block per 4.1.0 issue), `use-parallax.test.tsx` (the hook on plain markup). Two more jsdom traps: `@mantine-tests/core`'s `rerender` remounts the tree, so a "when a prop changes" test needs `renderStable`; and jsdom drops every gradient (`style.background`, `backgroundImage` read back empty), so assert gradients in the browser and the live variables in jest. Hover, touch, focus and keyboard handling are testable in jsdom (`matchMedia` is mocked to `matches: false`, so reduced motion is off), with two traps that each let a hover test pass without ever hovering: `container.firstElementChild` is one of MantineProvider's `<style>` tags, not Parallax (and `[class]` matches the outer Box, which renders `class=""`) -- use `getBoxes(container)`, which takes the inner root and its parent; and `fireEvent` must come from `@testing-library/react`, because React runs `onMouseEnter`/`onMouseLeave` from `mouseover`/`mouseout` and `onFocus`/`onBlur` from `focusin`/`focusout`, which the `@testing-library/dom` version never fires. Keep a positive control next to every "does not activate" test (the same event on the same element of an enabled card does activate): a negative assertion also passes when the event reaches nothing. jsdom has no layout: pointer-driven tilt needs `getBoundingClientRect` and `requestAnimationFrame` stubbed, and it drops Mantine's `calc(... var(--mantine-scale))` sizes, so the outer Box's `w`/`h` are not observable (the root's `height: 100%` is).

## Known Issues
- `contentParallax` uses `React.Children.map` + `cloneElement` -- does not work with Fragment or non-element children.
- Gyroscope support (`gyroscopeEnabled`) requires the DeviceOrientation API -- not available in all browsers. On iOS 13+, permission must be requested on user interaction.

## Ecosystem
This repo is part of the Mantine Extensions ecosystem, derived from the `mantine-base-component` template. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
