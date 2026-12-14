import {
  Box,
  factory,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
} from '@mantine/core';
import { clamp } from '@mantine/hooks';
import React, { useEffect } from 'react';
import { useParallaxContext } from './ParallaxContext';

export type ParallaxLayerStylesNames = 'layer';

export interface ParallaxLayerProps
  extends BoxProps, CompoundStylesApiProps<ParallaxLayerFactory>, ElementProps<'div'> {
  /**
   * The depth multiplier for this layer's parallax movement.
   * Higher values result in more movement.
   * @default 1
   */
  depth?: number;

  /**
   * The distance in px the layer travels at the card's edge when `depth` is 1, whatever the
   * `threshold`: the layer moves `depth × shift` px at the edge and no further. Without it, the
   * layer moves `depth` px per degree of rotation.
   */
  shift?: number;

  /**
   * Lifts the layer out of the card's plane by this many px (`translateZ`), so it floats in front
   * of the card as it tilts. Perspective alone already moves it toward the pointer: pair it with
   * `depth={0}` unless it should travel further. Such a layer cannot be clipped by the card:
   * `overflow`, `opacity`, `filter` or `mask` on an element between them flattens it.
   * @default 0
   */
  z?: number;

  /** The content to be rendered inside the layer. */
  children?: React.ReactNode;
}

export type ParallaxLayerFactory = Factory<{
  props: ParallaxLayerProps;
  ref: HTMLDivElement;
  stylesNames: ParallaxLayerStylesNames;
  compound: true;
}>;

const defaultProps = {
  depth: 1,
  z: 0,
} satisfies Partial<ParallaxLayerProps>;

export const ParallaxLayer = factory<ParallaxLayerFactory>((_props) => {
  const props = useProps('ParallaxLayer', defaultProps, _props);
  const { classNames, className, style, styles, depth, shift, z, children, ...others } = props;
  const ctx = useParallaxContext();
  const { registerZLayer } = ctx;

  const lifted = z !== 0;
  useEffect(
    () => (lifted && registerZLayer ? registerZLayer() : undefined),
    [lifted, registerZLayer]
  );

  const isActive = ctx.isHovering || ctx.rotation.x !== 0 || ctx.rotation.y !== 0;
  const duration = ctx.isHovering ? ctx.hoverDuration : ctx.restDuration;

  let translateX = 0;
  let translateY = 0;
  if (isActive) {
    if (shift === undefined) {
      translateX = ctx.rotation.y * depth;
      translateY = ctx.rotation.x * -depth;
    } else {
      // Travel over the edge angle, clamped: independent of threshold
      const edge = ctx.edgeAngle || 1;
      translateX = clamp(ctx.rotation.y / edge, -1, 1) * depth * shift;
      translateY = clamp(-ctx.rotation.x / edge, -1, 1) * depth * shift;
    }
  }

  const layerStyle: React.CSSProperties = {
    transform: `translateX(${translateX}px) translateY(${translateY}px)${lifted ? ` translateZ(${z}px)` : ''}`,
    transformStyle: 'preserve-3d',
    transition:
      ctx.prefersReducedMotion || ctx.springEffect
        ? 'none'
        : `transform ${duration}ms ${ctx.transitionEasing}`,
  };

  // A provider value built by hand (no getStyles) gets the layer without the Styles API
  const stylesProps = ctx.getStyles
    ? ctx.getStyles('layer', { className, classNames, styles, style: [layerStyle, style] })
    : { className, style: [layerStyle, style] };

  return (
    <Box {...stylesProps} {...others}>
      {children}
    </Box>
  );
});

ParallaxLayer.displayName = 'ParallaxLayer';

export namespace ParallaxLayer {
  export type Props = ParallaxLayerProps;
  export type StylesNames = ParallaxLayerStylesNames;
  export type Factory = ParallaxLayerFactory;
}
