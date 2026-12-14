import { createSafeContext, type GetStylesApi } from '@mantine/core';
import type { ParallaxFactory } from './Parallax';

export interface ParallaxContextValue {
  rotation: { x: number; y: number };
  isHovering: boolean;
  perspectiveValue: string;
  /** The duration of the moves while active, in ms (the enter duration right after activation). */
  hoverDuration: number;
  restDuration: number;
  transitionEasing: string;
  prefersReducedMotion: boolean | undefined;
  springEffect: boolean;
  // Optional so that a value built by hand for ParallaxProvider before 4.1.0 still type-checks;
  // Parallax always provides them.
  /** The angle at the card's edge, threshold / 2. */
  edgeAngle?: number;
  /** Styles API of the parent Parallax, used by Parallax.Layer. */
  getStyles?: GetStylesApi<ParallaxFactory>;
  /** Registers a layer lifted with z; returns its unregister function. */
  registerZLayer?: () => () => void;
}

export const [ParallaxProvider, useParallaxContext] = createSafeContext<ParallaxContextValue>(
  'ParallaxLayer/Parallax.Layer must be used within a Parallax component'
);
