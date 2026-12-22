import {
  Box,
  createVarsResolver,
  getRadius,
  getThemeColor,
  polymorphicFactory,
  useMantineTheme,
  useProps,
  useStyles,
  type BoxProps,
  type CSSProperties,
  type MantineColor,
  type MantineRadius,
  type PolymorphicFactory,
  type StylesApiProps,
} from '@mantine/core';
import { clamp, useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ParallaxProvider } from './ParallaxContext';
import {
  ParallaxLayer,
  type ParallaxLayerFactory,
  type ParallaxLayerProps,
  type ParallaxLayerStylesNames,
} from './ParallaxLayer';
import { useParallaxEngine } from './use-parallax';
import classes from './Parallax.module.css';

export type ParallaxStylesNames = 'wrapper' | 'root' | 'content' | 'light' | 'glare' | 'layer';

/**
 * Props for the Parallax component.
 */
export interface ParallaxBaseProps {
  /**
   * The full swing of the tilt in degrees: the card turns ±threshold / 2 at its edges
   * (40 tilts 20° at the edge).
   * @default 40
   */
  threshold?: number;

  /**
   * The perspective while the card is active: a number of px (10000 or more turns it off)
   * or any CSS value, such as `'40rem'`, `'50vw'` or `'var(--card-perspective)'`.
   * @default 1000
   */
  perspective?: number | string;

  /**
   * If true, enables parallax effect on the background.
   * @default false
   */
  backgroundParallax?: boolean;

  /**
   * The threshold value for triggering the background parallax effect.
   * @default 1
   */
  backgroundParallaxThreshold?: number;

  /**
   * If true, enables the parallax effect.
   * @default false
   */
  contentParallax?: boolean;

  /**
   * The distance value for the parallax effect.
   * Only effective when `contentParallax` is true.
   * @default 0
   */
  contentParallaxDistance?: number;

  /**
   * The URL of the background image.
   */
  backgroundImage?: string;

  /**
   * If true, applies a light effect to the parallax content.
   * @default false
   */
  lightEffect?: boolean;

  /**
   * If true, draws the light above the content; if false, behind it.
   * @default false
   */
  lightOverlay?: boolean;

  /**
   * The intensity of the light effect.
   * @default 0.2
   */
  lightIntensity?: number;

  /**
   * The size of the light effect.
   * @default 50
   */
  lightSize?: number;

  /**
   * The color of the light effect.
   * @default 'rgba(255, 255, 255, .1)'
   */
  lightColor?: MantineColor;

  /**
   * The type of gradient for the light effect.
   * @default 'radial'
   */
  lightGradientType?: 'radial' | 'linear';

  /**
   * The angle of the light gradient.
   * Only effective when `lightGradientType` is `'linear'`.
   * @default 0
   */
  lightGradientAngle?: number;

  /**
   * How the light follows the pointer. `'background'` redraws its gradient at the pointer on every
   * frame; `'transform'` draws it once and moves it on the compositor, so it glides back to the
   * centre on leave, or fades out in place with `--parallax-light-rest-opacity: 0`. In `'transform'`
   * the radial keeps one size instead of growing toward the corners. In `'background'` the light
   * jumps back to the centre on leave, as before 4.1.0.
   * @default 'background'
   */
  lightMotion?: 'background' | 'transform';

  /**
   * The initial rotation X of the parallax component.
   */
  initialRotationX?: number;

  /**
   * The initial rotation Y of the parallax component.
   */
  initialRotationY?: number;

  /**
   * The initial rotation Z of the parallax component.
   */
  initialRotationZ?: number;

  /**
   * The perspective at rest: a number of px (10000 or more turns it off) or any CSS value.
   * @default 1000
   */
  initialPerspective?: number | string;

  /**
   * The initial skew X of the parallax component.
   */
  initialSkewX?: number;

  /**
   * The initial skew Y of the parallax component.
   */
  initialSkewY?: number;

  /**
   * If true, disables the parallax component.
   * @default false
   */
  disabled?: boolean;

  /**
   * If true, resets rotation to initial values when mouse/touch leaves.
   * If false, keeps the last rotation position.
   * @default true
   */
  resetOnLeave?: boolean;

  /**
   * If true, inverts the rotation direction (card tilts away from the cursor).
   * @default false
   */
  invertRotation?: boolean;

  /**
   * Clamps the rotation to a maximum degree value: the card stops turning in the outer part of
   * its surface, while `threshold` scales the whole swing.
   */
  maxRotation?: number;

  /**
   * Follows the pointer anywhere on the page, not only over the card. `true` measures the pointer
   * against the card's size and holds the edge angle beyond it, as Mantine's Tilt does; `'viewport'`
   * measures it against half the viewport, so the card turns gradually across the page. While
   * tracking, light and glare follow the pointer, `hoverScale` applies only over the card, and the
   * card returns to rest when the pointer leaves the window (with `resetOnLeave`).
   * @default false
   */
  trackWindow?: boolean | 'viewport';

  /**
   * If true, enables touch interactions on mobile devices.
   * @default true
   */
  touchEnabled?: boolean;

  /**
   * The `touch-action` of the card while touch is enabled. `'none'` lets a drag in any direction
   * tilt the card; `'pan-y'` lets a vertical swipe that starts on the card scroll the page.
   * @default 'none'
   */
  touchAction?: React.CSSProperties['touchAction'];

  /**
   * If true, enables gyroscope-based rotation on mobile devices using the DeviceOrientation API.
   * On iOS 13+, permission will be requested on the first user interaction (tap/click).
   * When active, the card tilts based on physical device orientation.
   * @default false
   */
  gyroscopeEnabled?: boolean;

  /**
   * The sensitivity multiplier for gyroscope rotation.
   * Higher values produce more rotation for the same device tilt.
   * @default 1
   */
  gyroscopeSensitivity?: number;

  /**
   * If true, enables spring-based physics animation instead of CSS transitions.
   * Produces more natural, physically-based movement with overshoot and oscillation.
   * @default false
   */
  springEffect?: boolean;

  /**
   * The stiffness of the spring (tension). Higher values produce a snappier response.
   * Only effective when `springEffect` is true.
   * @default 150
   */
  springStiffness?: number;

  /**
   * The damping coefficient of the spring. Higher values reduce oscillation.
   * Only effective when `springEffect` is true.
   * @default 12
   */
  springDamping?: number;

  /**
   * If true, enables keyboard interaction (arrow keys to tilt, Escape to reset).
   * Makes the card's wrapper focusable and adds ARIA attributes; style its focus through the
   * `wrapper` selector.
   * @default false
   */
  keyboardEnabled?: boolean;

  /**
   * The number of degrees the card rotates per arrow key press.
   * Only effective when `keyboardEnabled` is true.
   * @default 5
   */
  keyboardStep?: number;

  /**
   * The accessible name of the focusable wrapper when `keyboardEnabled` is set.
   * @default 'Interactive parallax card. Use arrow keys to tilt, Escape to reset.'
   */
  keyboardLabel?: string;

  /**
   * The `aria-roledescription` of the focusable wrapper when `keyboardEnabled` is set.
   * @default 'parallax card'
   */
  keyboardRoleDescription?: string;

  /**
   * The scale factor applied when hovering.
   * Set to 1 for no scaling.
   * @default 1
   */
  hoverScale?: number;

  /**
   * The duration in milliseconds of the return to rest.
   * @default 300
   */
  transitionDuration?: number;

  /**
   * The duration in milliseconds of the moves while the card is active (card, layers,
   * `contentParallax` children, `lightMotion="transform"` and the `spot` and `sheen` glare). `0`
   * follows the pointer with no transition.
   * Defaults to a third of `transitionDuration`.
   */
  hoverTransitionDuration?: number;

  /**
   * The duration in milliseconds of the first move after the card becomes active, so a pointer
   * entering near an edge does not snap the card to the edge angle; then the move duration takes
   * over. No effect with `springEffect`. Try 250.
   */
  enterTransitionDuration?: number;

  /**
   * The easing function for the transition.
   * @default 'ease-out'
   */
  transitionEasing?: string;

  /**
   * If true, enables a dynamic shadow that moves opposite to the card rotation.
   * @default false
   */
  shadowEffect?: boolean;

  /**
   * The color of the dynamic shadow.
   * Supports any Mantine color value (e.g., 'dark.4', 'blue', 'rgba(0,0,0,0.4)').
   * With `shadowElevation`, the default is a color per color scheme.
   * @default 'rgba(0, 0, 0, 0.4)'
   */
  shadowColor?: MantineColor;

  /**
   * The blur radius of the dynamic shadow in pixels.
   * @default 30
   */
  shadowBlur?: number;

  /**
   * The multiplier for the shadow offset relative to rotation.
   * Higher values make the shadow move further.
   * @default 0.8
   */
  shadowOffset?: number;

  /**
   * How high the card floats, in px. With a value, `shadowEffect` draws a shadow below the card,
   * plus a small ambient shadow, that follows the rotation and deepens while active, with colors
   * that read in both color schemes. `0` keeps the single shadow around the card.
   * @default 0
   */
  shadowElevation?: number;

  /**
   * If true, enables a glare reflection effect that follows the cursor.
   * @default false
   */
  glareEffect?: boolean;

  /**
   * The shape of the glare. `'band'` is a band through the centre that turns with the pointer;
   * `'spot'` is a radial highlight that follows the pointer; `'sheen'` is a narrow highlight at a
   * fixed angle that slides with the rotation. `'spot'` and `'sheen'` move on the compositor.
   * @default 'band'
   */
  glareType?: 'band' | 'spot' | 'sheen';

  /**
   * The color of the glare highlight. Unset, the band uses `'rgba(255, 255, 255, 0.4)'` and the
   * spot and sheen use white (their strength is `glareMaxOpacity`).
   */
  glareColor?: MantineColor;

  /**
   * The maximum opacity of the glare effect (0 to 1).
   * @default 0.4
   */
  glareMaxOpacity?: number;

  /**
   * The size of the glare as a percentage (0 to 100): the band's width; the spot's radius at half
   * strength, as a percentage of the card's shorter side; the sheen's width, about that percentage
   * of the card's width.
   * @default 30
   */
  glareSize?: number;

  /**
   * If true, renders the glare on top of the content. If false, renders behind.
   * @default true
   */
  glareOverlay?: boolean;

  /**
   * Under `prefers-reduced-motion: reduce`, lets hover, touch and focus still answer without
   * moving anything: the glare fades in at a fixed spot and the shadow deepens in place.
   * @default false
   */
  reducedMotionFeedback?: boolean;

  /**
   * Border radius of the parallax card.
   * Supports Mantine theme values ('xs', 'sm', 'md', 'lg', 'xl'), CSS strings, or numbers.
   */
  radius?: MantineRadius | (string & {}) | number;

  /**
   * Callback fired whenever the rotation changes.
   * Receives the current rotation values and hover state.
   */
  onRotationChange?: (values: { rotateX: number; rotateY: number; isHovering: boolean }) => void;

  /**
   * Called when the card becomes active or inactive: pointer enter and leave on the untilted
   * wrapper, touch, keyboard focus and blur, the gyroscope, window tracking. Not called on mount.
   * Prefer it to `onMouseEnter` / `onMouseLeave`, which land on the tilting card.
   */
  onHoverChange?: (isHovering: boolean) => void;

  /**
   * The content to be rendered inside the parallax component.
   */
  children?: React.ReactNode;
}

export type ParallaxCssVariables = {
  root:
    | '--parallax-radius'
    | '--parallax-transition-duration'
    | '--parallax-transition-easing'
    | '--parallax-glare-color'
    | '--parallax-glare-opacity'
    | '--parallax-glare-size'
    | '--parallax-shadow-color'
    | '--parallax-shadow-ambient'
    | '--parallax-light-rest-opacity'
    | '--parallax-glare-blend-mode';
  light: '--parallax-light-gradient' | '--parallax-light-dir-x' | '--parallax-light-dir-y';
};

export interface ParallaxProps
  extends BoxProps, ParallaxBaseProps, StylesApiProps<ParallaxFactory> {}

export type ParallaxFactory = PolymorphicFactory<{
  props: ParallaxProps;
  defaultComponent: 'div';
  defaultRef: HTMLDivElement;
  stylesNames: ParallaxStylesNames;
  vars: ParallaxCssVariables;
  staticComponents: {
    Layer: typeof ParallaxLayer;
  };
}>;

const DEFAULT_SHADOW_COLOR = 'rgba(0, 0, 0, 0.4)';
const DEFAULT_BAND_GLARE_COLOR = 'rgba(255, 255, 255, 0.4)';
const DEFAULT_KEYBOARD_LABEL =
  'Interactive parallax card. Use arrow keys to tilt, Escape to reset.';

export const defaultProps = {
  threshold: 40,
  perspective: 1000,
  backgroundParallax: false,
  backgroundParallaxThreshold: 1,
  contentParallax: false,
  contentParallaxDistance: 0,
  lightEffect: false,
  lightOverlay: false,
  lightIntensity: 0.2,
  lightSize: 50,
  lightColor: 'rgba(255, 255, 255, .1)',
  lightGradientType: 'radial',
  lightGradientAngle: 0,
  lightMotion: 'background',
  initialRotationX: 0,
  initialRotationY: 0,
  initialRotationZ: 0,
  initialPerspective: 1000,
  initialSkewX: 0,
  initialSkewY: 0,
  resetOnLeave: true,
  invertRotation: false,
  trackWindow: false,
  touchEnabled: true,
  touchAction: 'none',
  gyroscopeEnabled: false,
  gyroscopeSensitivity: 1,
  springEffect: false,
  springStiffness: 150,
  springDamping: 12,
  keyboardEnabled: false,
  keyboardStep: 5,
  keyboardLabel: DEFAULT_KEYBOARD_LABEL,
  keyboardRoleDescription: 'parallax card',
  hoverScale: 1,
  transitionDuration: 300,
  transitionEasing: 'ease-out',
  shadowEffect: false,
  shadowBlur: 30,
  shadowOffset: 0.8,
  shadowElevation: 0,
  glareEffect: false,
  glareType: 'band',
  glareMaxOpacity: 0.4,
  glareSize: 30,
  glareOverlay: true,
  reducedMotionFeedback: false,
} satisfies Partial<ParallaxProps>;

/** Where the glare sits while reduced motion holds the pointer still. */
const STILL_GLARE = { x: 32, y: 22 };

const round = (value: number) => Math.round(value * 100) / 100;

function toPerspective(value: number | string) {
  if (typeof value === 'string') {
    return value;
  }
  return value < 10000 ? `${value}px` : 'none';
}

const varsResolver = createVarsResolver<ParallaxFactory>(
  (
    theme,
    {
      radius,
      transitionDuration,
      transitionEasing,
      glareColor,
      glareMaxOpacity,
      glareSize,
      shadowColor,
      lightMotion,
      lightColor,
      lightIntensity,
      lightSize,
      lightGradientType,
      lightGradientAngle,
    }
  ) => {
    let lightGradient: string | undefined;
    let lightDirX: string | undefined;
    let lightDirY: string | undefined;

    // In 'transform' the gradient is drawn once on a layer twice the card's size, so its stops are
    // halved: at the centre it matches the gradient 'background' draws.
    if (lightMotion === 'transform') {
      const color = getThemeColor(lightColor, theme);
      const intensity = lightIntensity ?? defaultProps.lightIntensity;
      const size = lightSize ?? defaultProps.lightSize;
      if (lightGradientType === 'linear') {
        const angle = lightGradientAngle ?? 0;
        const radians = (angle * Math.PI) / 180;
        lightGradient = `linear-gradient(${angle}deg, rgba(255,255,255,0) ${round(50 - size / 2)}%, ${color} 50%, rgba(255,255,255,0) ${round(50 + size / 2)}%)`;
        lightDirX = String(round(Math.sin(radians)));
        lightDirY = String(round(-Math.cos(radians)));
      } else {
        lightGradient = `radial-gradient(circle at 50% 50%, ${color} ${round(intensity * 50)}%, rgba(255,255,255,0) ${round(size / 2)}%)`;
      }
    }

    return {
      root: {
        '--parallax-radius': radius === undefined ? undefined : getRadius(radius),
        '--parallax-transition-duration':
          transitionDuration === undefined ? undefined : `${transitionDuration}ms`,
        '--parallax-transition-easing': transitionEasing,
        '--parallax-glare-color':
          glareColor === undefined ? undefined : getThemeColor(glareColor, theme),
        '--parallax-glare-opacity':
          glareMaxOpacity === undefined ? undefined : String(glareMaxOpacity),
        '--parallax-glare-size': glareSize === undefined ? undefined : `${glareSize}%`,
        '--parallax-shadow-color':
          shadowColor === undefined ? undefined : getThemeColor(shadowColor, theme),
        // Set by CSS or by the consumer, never from props
        '--parallax-shadow-ambient': undefined,
        '--parallax-light-rest-opacity': undefined,
        '--parallax-glare-blend-mode': undefined,
      },
      light: {
        '--parallax-light-gradient': lightGradient,
        '--parallax-light-dir-x': lightDirX,
        '--parallax-light-dir-y': lightDirY,
      },
    };
  }
);

export const Parallax = polymorphicFactory<ParallaxFactory>((_props) => {
  const props = useProps('Parallax', defaultProps, _props);
  const theme = useMantineTheme();

  const {
    threshold,
    perspective,
    backgroundParallax,
    backgroundParallaxThreshold,
    contentParallax,
    contentParallaxDistance,
    backgroundImage,
    lightEffect,
    lightOverlay,
    lightIntensity,
    lightSize,
    lightColor,
    lightGradientType,
    lightGradientAngle,
    lightMotion,
    initialRotationX,
    initialRotationY,
    initialRotationZ,
    initialPerspective,
    initialSkewX,
    initialSkewY,
    disabled,
    resetOnLeave,
    invertRotation,
    maxRotation,
    trackWindow,
    touchEnabled,
    touchAction,
    gyroscopeEnabled,
    gyroscopeSensitivity,
    springEffect,
    springStiffness,
    springDamping,
    keyboardEnabled,
    keyboardStep,
    keyboardLabel,
    keyboardRoleDescription,
    hoverScale,
    transitionDuration,
    hoverTransitionDuration,
    enterTransitionDuration,
    transitionEasing,
    shadowEffect,
    shadowColor,
    shadowBlur,
    shadowOffset,
    shadowElevation,
    glareEffect,
    glareType,
    glareColor,
    glareMaxOpacity,
    glareSize,
    glareOverlay,
    reducedMotionFeedback,
    radius,
    onRotationChange,
    onHoverChange,
    w,
    h,
    mod,
    ref,

    classNames,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    children,
    className,

    ...others
  } = props;

  // Keys come through the wrapper's onKeyDown prop, so children and ancestors see them as in 4.0
  const parallax = useParallaxEngine<HTMLDivElement>(
    {
      threshold,
      maxRotation,
      invertRotation,
      resetOnLeave,
      disabled,
      touchEnabled,
      gyroscopeEnabled,
      gyroscopeSensitivity,
      keyboardEnabled,
      keyboardStep,
      springEffect,
      springStiffness,
      springDamping,
      trackWindow,
      reducedMotionFeedback,
      onRotationChange,
      onHoverChange,
    },
    { nativeKeys: false }
  );

  const prefersReducedMotion = parallax.reducedMotion;
  const isDisabled = disabled || (prefersReducedMotion && !reducedMotionFeedback);
  // Reduced motion with feedback: the card answers, nothing moves
  const still = prefersReducedMotion && reducedMotionFeedback;
  const isHovering = parallax.isActive;
  const rotation = { x: parallax.rotateX, y: parallax.rotateY };

  const getStyles = useStyles<ParallaxFactory>({
    name: 'Parallax',
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  // A ref put through attributes must not replace the refs Parallax relies on
  const attributeRef = (selector: 'wrapper' | 'root') =>
    (attributes?.[selector] as { ref?: React.Ref<HTMLDivElement> } | undefined)?.ref;
  const wrapperRef = useMergedRef(parallax.ref, attributeRef('wrapper'));
  const rootRef = useMergedRef(ref, attributeRef('root'));

  // getStyles is a new function on every render: Parallax.Layer reads it through a wrapper that
  // changes only with the styling inputs, so the context holds between frames and the layers
  // still restyle when classNames, styles, attributes, unstyled, vars or the theme change
  const getStylesRef = useRef(getStyles);
  getStylesRef.current = getStyles;
  const getLayerStyles = useCallback<typeof getStyles>(
    (selector, options) => getStylesRef.current(selector, options),
    [classNames, styles, attributes, unstyled, vars, theme]
  );

  // How far the card was turned when the input left it, in degrees
  const leftAtRef = useRef(0);
  useIsomorphicEffect(() => {
    if (isHovering) {
      leftAtRef.current = Math.hypot(rotation.x, rotation.y);
    }
  });

  // The first move after activation can use its own, longer duration
  const [entering, setEntering] = useState(false);
  const enterEnabled =
    enterTransitionDuration !== undefined && !springEffect && !prefersReducedMotion;
  useIsomorphicEffect(() => {
    if (!isHovering || !enterEnabled) {
      setEntering(false);
      return;
    }
    setEntering(true);
    const timeout = window.setTimeout(() => setEntering(false), enterTransitionDuration);
    return () => window.clearTimeout(timeout);
    // Restart only on activation, not when the duration changes mid-hover
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHovering, enterEnabled]);

  // Layers with z need preserve-3d on the content wrapper, only while one is mounted
  const [zLayers, setZLayers] = useState(0);
  const registerZLayer = useCallback(() => {
    setZLayers((count) => count + 1);
    return () => setZLayers((count) => count - 1);
  }, []);

  const initialPerspectiveValue = toPerspective(initialPerspective);
  const perspectiveValue = toPerspective(perspective);

  const restDuration = transitionDuration;
  const hoverDuration = hoverTransitionDuration ?? Math.round(transitionDuration / 3);
  const trackingOutside =
    !!trackWindow && isHovering && parallax.source === 'pointer' && !parallax.isPointerOver;
  // The card and its layers: the enter duration first, the return duration while tracking the
  // pointer outside the card, the move duration otherwise
  const moveDuration =
    (entering ? enterTransitionDuration : undefined) ??
    (trackingOutside ? restDuration : hoverDuration);

  const scaled =
    isHovering &&
    !still &&
    hoverScale !== 1 &&
    (!trackWindow || parallax.source !== 'pointer' || parallax.isPointerOver);
  const scaleValue = scaled ? ` scale(${hoverScale})` : '';

  // The largest angle the card reaches: half the threshold, or maxRotation when it is lower
  const edgeAngle =
    maxRotation === undefined ? threshold / 2 : Math.min(threshold / 2, maxRotation);
  const glarePosition = still ? STILL_GLARE : { x: parallax.pointerX, y: parallax.pointerY };

  // Shadow
  const elevated = shadowEffect && shadowElevation > 0;
  let boxShadow: string | undefined;
  if (shadowEffect) {
    const hasShadowRotation = isHovering || rotation.x !== 0 || rotation.y !== 0;
    const shadowX = hasShadowRotation ? -rotation.y * shadowOffset : 0;
    const shadowY = hasShadowRotation ? rotation.x * shadowOffset : 0;
    const lift = isHovering ? 1 : 0;

    if (elevated) {
      // A key shadow below the card, lifted and softened while active, plus an ambient contact
      // shadow, in multiples of the elevation so that small and large values both hold. Under
      // reduced motion with feedback it only softens: it never moves.
      const e = shadowElevation;
      const keyY = e + shadowY + (still ? 0 : 0.6 * e * lift);
      const keyBlur = shadowBlur + 0.4 * e + e * lift;
      boxShadow = `${round(shadowX)}px ${round(keyY)}px ${round(keyBlur)}px ${round(-0.7 * e)}px var(--parallax-shadow-color), 0 ${round(Math.max(1, e / 7))}px ${round(0.45 * e)}px -1px var(--parallax-shadow-ambient)`;
    } else {
      const blur = still && isHovering ? shadowBlur * 1.5 : shadowBlur;
      boxShadow = `${shadowX}px ${shadowY}px ${blur}px ${getThemeColor(shadowColor ?? DEFAULT_SHADOW_COLOR, theme)}`;
    }
  }

  const restShadowTransition = shadowEffect
    ? `, box-shadow ${restDuration}ms ${transitionEasing}`
    : '';
  // The elevated shadow lifts on enter instead of snapping in
  const moveShadowTransition = elevated ? `, box-shadow ${moveDuration}ms ${transitionEasing}` : '';

  const rotateTransform = (x: number, y: number) =>
    `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${initialRotationZ}deg) skewX(${initialSkewX}deg) skewY(${initialSkewY}deg)`;

  // With the spring no CSS transition brings the card back: until the spring settles, the pose at
  // rest is the rotation it still has plus a growing share of the initial one, so it starts from where it is
  const angle = Math.hypot(rotation.x, rotation.y);
  const springing = springEffect && !isHovering && !prefersReducedMotion && leftAtRef.current > 0;
  const arrived = springing ? 1 - Math.min(1, angle / leftAtRef.current) : 1;
  const restX = initialRotationX * arrived + (springing ? rotation.x : 0);
  const restY = initialRotationY * arrived + (springing ? rotation.y : 0);

  const cardStyle: CSSProperties = {
    // box-shadow is NOT GPU-accelerated — transitioning it during hover causes repaint lag.
    // During hover, rotation updates at 60fps via RAF so the shadow is already smooth.
    // We only transition box-shadow on rest (mouse leave) for a smooth return to zero.
    transition: prefersReducedMotion
      ? still && shadowEffect
        ? `box-shadow ${restDuration}ms ${transitionEasing}`
        : 'none'
      : springEffect
        ? `background-position ${restDuration}ms ${transitionEasing}${isHovering && elevated ? moveShadowTransition : restShadowTransition}`
        : isHovering
          ? `transform ${moveDuration}ms ${transitionEasing}${moveShadowTransition}`
          : `transform ${restDuration}ms ${transitionEasing}, background-position ${restDuration}ms ${transitionEasing}${restShadowTransition}`,
    transform:
      isHovering && !still
        ? `perspective(${perspectiveValue}) ${rotateTransform(rotation.x, rotation.y)}${scaleValue}`
        : !resetOnLeave && (rotation.x !== 0 || rotation.y !== 0)
          ? `perspective(${perspectiveValue}) ${rotateTransform(rotation.x, rotation.y)}`
          : `perspective(${initialPerspectiveValue}) ${rotateTransform(restX, restY)}`,
    transformStyle: 'preserve-3d',
    overflow: 'visible',
    // Live values for CSS: pointer position over the card (0 to 100) and rotation over the edge
    // angle (-1 to 1, x follows rotateY and y follows -rotateX, so both point toward the pointer)
    '--parallax-pointer-x': String(round(parallax.pointerX)),
    '--parallax-pointer-y': String(round(parallax.pointerY)),
    '--parallax-ratio-x': String(round(clamp(rotation.y / (edgeAngle || 1), -1, 1))),
    '--parallax-ratio-y': String(round(clamp(-rotation.x / (edgeAngle || 1), -1, 1))),
    '--parallax-move-duration': `${moveDuration}ms`,
  };

  // Only the keys an effect needs: an undefined key would override the consumer's style,
  // styles.root and theme styles, which Mantine merges before this object
  if (boxShadow !== undefined) {
    cardStyle.boxShadow = boxShadow;
  }
  if (backgroundImage) {
    cardStyle.backgroundImage = `url(${backgroundImage})`;
    cardStyle.backgroundPosition =
      isHovering && backgroundParallax
        ? `${50 + rotation.y * backgroundParallaxThreshold}% ${50 - rotation.x * backgroundParallaxThreshold}%`
        : backgroundParallax
          ? `${50 + initialRotationY * backgroundParallaxThreshold}% ${50 - initialRotationX * backgroundParallaxThreshold}%`
          : 'center center';
  }

  // Inline, as in 4.0: light and glare keep covering the card with unstyled or without styles.css
  const overlayStyle = (zIndex: number): CSSProperties => ({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex,
    borderRadius: 'inherit',
  });

  // What the light and the band glare transition while active. Not their gradient, which Safari
  // interpolates: it would trail the pointer there, and only there
  const fade = `opacity ${restDuration}ms ${transitionEasing}`;

  // Light
  let lightStyle: CSSProperties = {};
  if (lightEffect) {
    const lightTransition = prefersReducedMotion ? (still ? fade : 'none') : undefined;

    if (lightMotion === 'transform') {
      lightStyle = { ...overlayStyle(lightOverlay ? 1 : -1), transition: lightTransition };
    } else {
      const lightGradientColor = getThemeColor(lightColor, theme);
      const pointerX = parallax.pointerX;
      const pointerY = parallax.pointerY;
      const gradient =
        lightGradientType === 'linear'
          ? `linear-gradient(${lightGradientAngle}deg, rgba(255,255,255,0) ${pointerX - lightSize}%, ${lightGradientColor} ${pointerX}%, rgba(255,255,255,0) ${pointerX + lightSize}%)`
          : `radial-gradient(circle at ${pointerX}% ${pointerY}%, ${lightGradientColor} ${lightIntensity * 100}%, rgba(255,255,255,0) ${lightSize}%)`;
      lightStyle = {
        ...overlayStyle(lightOverlay ? 1 : -1),
        background: gradient,
        transition:
          lightTransition ??
          (isHovering ? fade : `background ${restDuration}ms ${transitionEasing}, ${fade}`),
      };
    }
  }

  // Glare
  let glareStyle: CSSProperties = {};
  if (glareEffect) {
    if (glareType === 'band') {
      const glareGradientColor = getThemeColor(glareColor ?? DEFAULT_BAND_GLARE_COLOR, theme);
      const glareAngle = isHovering
        ? Math.atan2(glarePosition.y - 50, glarePosition.x - 50) * (180 / Math.PI) + 90
        : 225;
      glareStyle = {
        ...overlayStyle(glareOverlay ? 2 : -1),
        background: `linear-gradient(${glareAngle}deg, rgba(255,255,255,0) 0%, ${glareGradientColor} ${50 - glareSize / 2}%, ${glareGradientColor} ${50 + glareSize / 2}%, rgba(255,255,255,0) 100%)`,
        opacity: isHovering ? glareMaxOpacity : 0,
        transition: prefersReducedMotion
          ? still
            ? fade
            : 'none'
          : isHovering
            ? fade
            : `${fade}, background ${hoverDuration}ms ${transitionEasing}`,
      };
    } else {
      glareStyle = overlayStyle(glareOverlay ? 2 : -1);
      if (still) {
        // A fixed position for the spot and sheen, which read the live values
        Object.assign(glareStyle, {
          '--parallax-pointer-x': String(STILL_GLARE.x),
          '--parallax-pointer-y': String(STILL_GLARE.y),
          '--parallax-ratio-x': String(round((STILL_GLARE.x - 50) / 50)),
          '--parallax-ratio-y': String(round((STILL_GLARE.y - 50) / 50)),
        });
      }
    }
  }

  const contentChildren = contentParallax
    ? React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            style: {
              ...(child as React.ReactElement<any>).props.style,
              transform:
                isHovering || rotation.x !== 0 || rotation.y !== 0
                  ? `translateX(${rotation.y * (index + 1) * contentParallaxDistance}px) translateY(${rotation.x * (index + 1) * -contentParallaxDistance}px)`
                  : 'translateX(0px) translateY(0px)',
              transformStyle: 'preserve-3d',
              transition:
                prefersReducedMotion || springEffect
                  ? 'none'
                  : `transform ${moveDuration}ms ${transitionEasing}`,
            },
          });
        }
        return child;
      })
    : children;

  const { rotateX, rotateY } = parallax;
  const contextValue = useMemo(
    () => ({
      rotation: { x: rotateX, y: rotateY },
      isHovering,
      perspectiveValue,
      hoverDuration: moveDuration,
      restDuration,
      transitionEasing,
      prefersReducedMotion,
      springEffect,
      edgeAngle,
      getStyles: getLayerStyles,
      registerZLayer,
    }),
    [
      rotateX,
      rotateY,
      isHovering,
      perspectiveValue,
      moveDuration,
      restDuration,
      transitionEasing,
      prefersReducedMotion,
      springEffect,
      edgeAngle,
      getLayerStyles,
      registerZLayer,
    ]
  );

  return (
    <ParallaxProvider value={contextValue}>
      <Box
        w={w}
        h={h}
        tabIndex={keyboardEnabled ? 0 : undefined}
        role={keyboardEnabled ? 'group' : undefined}
        aria-roledescription={keyboardEnabled ? keyboardRoleDescription : undefined}
        aria-label={keyboardEnabled ? keyboardLabel : undefined}
        onKeyDown={
          keyboardEnabled
            ? (e) => {
                // Keys from a portal opened inside the card (a Menu dropdown) leave it alone, as
                // its pointer and focus events do
                if (e.currentTarget.contains(e.target as Node)) {
                  parallax.onKeyDown(e);
                }
              }
            : undefined
        }
        {...getStyles('wrapper', {
          style: {
            touchAction: touchEnabled && !isDisabled ? touchAction : undefined,
            outline: keyboardEnabled ? undefined : 'none',
          },
        })}
        ref={wrapperRef}
      >
        <Box
          h={h ? '100%' : undefined}
          {...others}
          {...getStyles('root', { style: cardStyle })}
          ref={rootRef}
          mod={[
            {
              active: isHovering,
              light: lightEffect,
              glare: glareEffect,
              shadow: shadowEffect,
              disabled,
              'track-window': !!trackWindow,
            },
            mod,
          ]}
        >
          <div
            {...getStyles('content', {
              style: zLayers > 0 ? { transformStyle: 'preserve-3d' } : undefined,
            })}
          >
            {contentChildren}
          </div>
          {lightEffect && (
            <div
              {...getStyles('light', { style: lightStyle })}
              data-motion={lightMotion}
              data-type={lightGradientType}
            />
          )}
          {glareEffect && (
            <div {...getStyles('glare', { style: glareStyle })} data-type={glareType} />
          )}
        </Box>
      </Box>
    </ParallaxProvider>
  );
});

Parallax.classes = classes;
Parallax.varsResolver = varsResolver;
Parallax.displayName = 'Parallax';
Parallax.Layer = ParallaxLayer;

export namespace Parallax {
  export type Props = ParallaxProps;
  export type StylesNames = ParallaxStylesNames;
  export type CssVariables = ParallaxCssVariables;
  export type Factory = ParallaxFactory;

  export namespace Layer {
    export type Props = ParallaxLayerProps;
    export type StylesNames = ParallaxLayerStylesNames;
    export type Factory = ParallaxLayerFactory;
  }
}
