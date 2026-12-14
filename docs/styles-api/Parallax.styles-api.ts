import type { ParallaxFactory } from '@gfazioli/mantine-parallax';
import type { StylesApiData } from '../components/styles-api.types';

export const ParallaxStylesApi: StylesApiData<ParallaxFactory> = {
  selectors: {
    wrapper:
      'Untilted wrapper that receives the pointer, touch and keyboard (the focusable element with keyboardEnabled)',
    root: 'The tilting card, inside the wrapper',
    content: 'Wrapper of the children',
    light: 'Light effect',
    glare: 'Glare reflection effect',
    layer: 'Parallax.Layer',
  },

  vars: {
    root: {
      '--parallax-radius': 'Controls `border-radius` of the parallax card',
      '--parallax-transition-duration': 'Duration of the return to rest, from `transitionDuration`',
      '--parallax-transition-easing': 'Easing of the transitions, from `transitionEasing`',
      '--parallax-glare-color': 'Color of the spot and sheen glare, from `glareColor`',
      '--parallax-glare-opacity':
        'Opacity of the spot and sheen glare while active, from `glareMaxOpacity`',
      '--parallax-glare-size': 'Size of the spot and sheen glare, from `glareSize`',
      '--parallax-glare-blend-mode':
        '`mix-blend-mode` of the spot and sheen glare, e.g. `soft-light` or `plus-lighter` on photos',
      '--parallax-shadow-color':
        'Key shadow color with `shadowElevation`, from `shadowColor` or a color per color scheme',
      '--parallax-shadow-ambient': 'Ambient shadow color with `shadowElevation`, per color scheme',
      '--parallax-light-rest-opacity':
        'Opacity of the light at rest, `1` by default; `0` hides it until the card is active',
    },
    light: {
      '--parallax-light-gradient': 'The light’s gradient with `lightMotion="transform"`',
      '--parallax-light-dir-x':
        'Horizontal direction of a linear light with `lightMotion="transform"`',
      '--parallax-light-dir-y':
        'Vertical direction of a linear light with `lightMotion="transform"`',
    },
  },

  modifiers: [
    {
      modifier: 'data-active',
      selector: 'root',
      condition: 'While the card is active (hover, touch, focus, keys, gyroscope, window tracking)',
    },
    { modifier: 'data-light', selector: 'root', condition: '`lightEffect` is set' },
    { modifier: 'data-glare', selector: 'root', condition: '`glareEffect` is set' },
    { modifier: 'data-shadow', selector: 'root', condition: '`shadowEffect` is set' },
    { modifier: 'data-disabled', selector: 'root', condition: '`disabled` is set' },
    { modifier: 'data-track-window', selector: 'root', condition: '`trackWindow` is set' },
    {
      modifier: 'data-motion',
      selector: 'light',
      value: '`background` or `transform`, from `lightMotion`',
    },
    {
      modifier: 'data-type',
      selector: 'light',
      value: '`radial` or `linear`, from `lightGradientType`',
    },
    {
      modifier: 'data-type',
      selector: 'glare',
      value: '`band`, `spot` or `sheen`, from `glareType`',
    },
  ],
};
