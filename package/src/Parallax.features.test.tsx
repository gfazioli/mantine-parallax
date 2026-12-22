import { render } from '@mantine-tests/core';
import { Portal } from '@mantine/core';
import { fireEvent, screen } from '@testing-library/react';
import React, { act, createRef } from 'react';
import { Parallax } from './Parallax';
import { ParallaxProvider } from './ParallaxContext';
import { ParallaxLayer } from './ParallaxLayer';
import {
  getBoxes,
  installDeviceOrientation,
  installFrameQueue,
  installTransitions,
  mockReducedMotion,
  renderStable,
  stubRect,
  switchableReducedMotion,
  type FrameQueue,
} from './test-utils';

// fireEvent comes from @testing-library/react: it fires mouseenter and mouseover, focus and
// focusin, which the native listeners and React both see.

let frames: FrameQueue;

beforeEach(() => {
  frames = installFrameQueue();
});

afterEach(() => {
  frames.restore();
});

/** Hover the wrapper and move to (x, y) inside a 200 × 100 rect at the origin. */
function hoverAt(outerBox: HTMLElement, x: number, y: number) {
  stubRect(outerBox);
  act(() => {
    fireEvent.mouseEnter(outerBox);
  });
  act(() => {
    fireEvent.mouseMove(outerBox, { clientX: x, clientY: y });
  });
  frames.flush();
}

describe('#77 consumer styles reach the card', () => {
  const keys = {
    boxShadow: '1px 2px 3px red',
    backgroundImage: 'url(https://example.com/a.png)',
    backgroundPosition: '10% 20%',
  };

  it('from style', () => {
    const { container } = render(<Parallax style={keys}>x</Parallax>);
    const { root } = getBoxes(container);
    expect(root.style.boxShadow).toBe('1px 2px 3px red');
    expect(root.style.backgroundImage).toBe('url(https://example.com/a.png)');
    expect(root.style.backgroundPosition).toBe('10% 20%');
  });

  it('from styles.root', () => {
    const { container } = render(<Parallax styles={{ root: keys }}>x</Parallax>);
    const { root } = getBoxes(container);
    expect(root.style.boxShadow).toBe('1px 2px 3px red');
    expect(root.style.backgroundImage).toBe('url(https://example.com/a.png)');
    expect(root.style.backgroundPosition).toBe('10% 20%');
  });

  it('from theme styles', () => {
    const { container } = render(<Parallax>x</Parallax>, {
      components: { Parallax: { styles: { root: keys } } },
    });
    const { root } = getBoxes(container);
    expect(root.style.boxShadow).toBe('1px 2px 3px red');
    expect(root.style.backgroundImage).toBe('url(https://example.com/a.png)');
  });

  it('the effects still win when they are on', () => {
    const { container } = render(
      <Parallax
        style={keys}
        shadowEffect
        shadowBlur={20}
        backgroundImage="https://example.com/b.png"
      >
        x
      </Parallax>
    );
    const { root } = getBoxes(container);
    expect(root.style.boxShadow).toContain('20px');
    expect(root.style.boxShadow).not.toContain('red');
    expect(root.style.backgroundImage).toBe('url(https://example.com/b.png)');
    expect(root.style.backgroundPosition).toBe('center center');
  });

  it('writes no backgroundPosition without backgroundImage, so bg keeps working', () => {
    const { container } = render(<Parallax bg="red">x</Parallax>);
    const { root } = getBoxes(container);
    expect(root.style.backgroundPosition).toBe('');
  });
});

describe('#78 gyroscope ignores empty readings', () => {
  let device: ReturnType<typeof installDeviceOrientation>;
  beforeEach(() => {
    device = installDeviceOrientation();
  });
  afterEach(() => device.restore());

  it('a null reading leaves the card at rest and touch still tilts it', () => {
    const { container } = render(
      <Parallax gyroscopeEnabled hoverScale={1.1} glareEffect>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    device.dispatch(null, null);
    expect(root.style.transform).not.toContain('scale');
    expect(root).not.toHaveAttribute('data-active');

    act(() => {
      fireEvent.touchStart(outerBox);
    });
    expect(root).toHaveAttribute('data-active');
  });

  it('positive control: a real reading activates the card', () => {
    const { container } = render(
      <Parallax gyroscopeEnabled hoverScale={1.1}>
        x
      </Parallax>
    );
    const { root } = getBoxes(container);
    device.dispatch(20, 20);
    expect(root).toHaveAttribute('data-active');
    expect(root.style.transform).toContain('scale(1.1)');
  });

  it('the first real reading after a null one is the baseline', () => {
    const { container } = render(<Parallax gyroscopeEnabled>x</Parallax>);
    const { root } = getBoxes(container);
    device.dispatch(null, null);
    device.dispatch(10, 10);
    device.dispatch(15, 15);
    expect(root.style.transform).toContain('rotateX(5deg)');
    expect(root.style.transform).toContain('rotateY(5deg)');
  });

  it('ignores 0/0 before the first real reading', () => {
    const { container } = render(<Parallax gyroscopeEnabled>x</Parallax>);
    const { root } = getBoxes(container);
    device.dispatch(0, 0);
    expect(root).not.toHaveAttribute('data-active');
    device.dispatch(30, 10);
    device.dispatch(34, 13);
    expect(root.style.transform).toContain('rotateX(4deg)');
    expect(root.style.transform).toContain('rotateY(3deg)');
  });

  it('after the baseline a missing angle keeps its last value', () => {
    const { container } = render(<Parallax gyroscopeEnabled>x</Parallax>);
    const { root } = getBoxes(container);
    device.dispatch(10, 10);
    device.dispatch(16, 12);
    device.dispatch(null, 14);
    expect(root.style.transform).toContain('rotateX(6deg)');
    expect(root.style.transform).toContain('rotateY(4deg)');
  });
});

describe('#79 keyboard strings', () => {
  it('defaults render as before', () => {
    const { container } = render(<Parallax keyboardEnabled>x</Parallax>);
    const { outerBox } = getBoxes(container);
    expect(outerBox).toHaveAttribute('aria-roledescription', 'parallax card');
    expect(outerBox).toHaveAttribute(
      'aria-label',
      'Interactive parallax card. Use arrow keys to tilt, Escape to reset.'
    );
  });

  it('custom strings land on the focusable wrapper', () => {
    const { container } = render(
      <Parallax keyboardEnabled keyboardLabel="Carta inclinabile" keyboardRoleDescription="carta">
        x
      </Parallax>
    );
    const { outerBox, root } = getBoxes(container);
    expect(outerBox).toHaveAttribute('tabindex', '0');
    expect(outerBox).toHaveAttribute('aria-label', 'Carta inclinabile');
    expect(outerBox).toHaveAttribute('aria-roledescription', 'carta');
    expect(root).not.toHaveAttribute('aria-label');
  });

  it('nothing lands without keyboardEnabled', () => {
    const { container } = render(<Parallax keyboardLabel="Carta">x</Parallax>);
    const { outerBox } = getBoxes(container);
    expect(outerBox).not.toHaveAttribute('aria-label');
  });
});

describe('#74 attributes', () => {
  it('reach every element and never the DOM as an attribute', () => {
    const { container } = render(
      <Parallax
        lightEffect
        glareEffect
        attributes={{
          wrapper: { 'data-w': '1' },
          root: { 'data-a': '1' },
          content: { 'data-b': '2' },
          light: { 'data-c': '3' },
          glare: { 'data-d': '4' },
        }}
      >
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    expect(outerBox).toHaveAttribute('data-w', '1');
    expect(root).toHaveAttribute('data-a', '1');
    expect(container.querySelector('.mantine-Parallax-content')).toHaveAttribute('data-b', '2');
    expect(container.querySelector('.mantine-Parallax-light')).toHaveAttribute('data-c', '3');
    expect(container.querySelector('.mantine-Parallax-glare')).toHaveAttribute('data-d', '4');
    expect(container.querySelector('[attributes]')).toBeNull();
  });

  it('a ref through attributes does not replace the refs Parallax relies on', () => {
    const wrapperRef = createRef<HTMLDivElement>();
    const rootRef = createRef<HTMLDivElement>();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Parallax ref={ref} attributes={{ wrapper: { ref: wrapperRef }, root: { ref: rootRef } }}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    expect(wrapperRef.current).toBe(outerBox);
    expect(rootRef.current).toBe(root);
    expect(ref.current).toBe(root);

    // Pointer input still reaches the wrapper's listeners
    hoverAt(outerBox, 200, 50);
    expect(root.style.transform).toContain('rotateY(20deg)');
  });
});

describe('#75 Parallax.Layer in the Styles API', () => {
  it('classNames and styles from the parent and from the layer, and a static class', () => {
    const { container } = render(
      <Parallax classNames={{ layer: 'from-parent' }} styles={{ layer: { color: 'red' } }}>
        <Parallax.Layer classNames={{ layer: 'from-layer' }} styles={{ layer: { fontSize: 12 } }}>
          a
        </Parallax.Layer>
      </Parallax>
    );
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer).toBeInTheDocument();
    expect(layer).toHaveClass('from-parent');
    expect(layer).toHaveClass('from-layer');
    expect(layer.style.color).toBe('red');
    expect(layer.style.fontSize).toBe('12px');
  });

  it('attributes and className reach the layer', () => {
    const { container } = render(
      <Parallax attributes={{ layer: { 'data-l': '1' } }}>
        <Parallax.Layer className="mine">a</Parallax.Layer>
      </Parallax>
    );
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer).toHaveAttribute('data-l', '1');
    expect(layer).toHaveClass('mine');
  });

  it('ref is typed as HTMLDivElement and attached', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Parallax>
        <Parallax.Layer ref={ref}>a</Parallax.Layer>
      </Parallax>
    );
    expect(ref.current).toBe(container.querySelector('.mantine-Parallax-layer'));
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('keeps today’s transform at rest', () => {
    const { container } = render(
      <Parallax>
        <Parallax.Layer depth={2}>a</Parallax.Layer>
      </Parallax>
    );
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer.style.transform).toBe('translateX(0px) translateY(0px)');
    expect(layer.style.transition).toBe('transform 300ms ease-out');
  });
});

describe('#90 implementation details from Tilt', () => {
  it('assigns varsResolver', () => {
    expect(typeof Parallax.varsResolver).toBe('function');
    const vars = (Parallax.varsResolver as any)(
      {} as any,
      {
        radius: 'md',
        transitionDuration: 300,
        glareMaxOpacity: 0.4,
      } as any
    );
    expect(vars.root['--parallax-transition-duration']).toBe('300ms');
    expect(vars.root['--parallax-glare-opacity']).toBe('0.4');
  });

  it('namespace types', () => {
    const props: Parallax.Props = { threshold: 10 };
    const layerProps: Parallax.Layer.Props = { depth: 2, shift: 10 };
    const selector: Parallax.StylesNames = 'wrapper';
    const layerSelector: Parallax.Layer.StylesNames = 'layer';
    const variable: keyof Parallax.CssVariables = 'root';
    expect([props.threshold, layerProps.depth, selector, layerSelector, variable]).toEqual([
      10,
      2,
      'wrapper',
      'layer',
      'root',
    ]);
  });

  it('state data attributes on the card', () => {
    const { container, rerender } = renderStable(<Parallax>x</Parallax>);
    const { root } = getBoxes(container);
    expect(root).not.toHaveAttribute('data-light');
    expect(root).not.toHaveAttribute('data-glare');
    expect(root).not.toHaveAttribute('data-shadow');
    expect(root).not.toHaveAttribute('data-disabled');
    rerender(
      <Parallax lightEffect glareEffect shadowEffect disabled trackWindow>
        x
      </Parallax>
    );
    const after = getBoxes(container).root;
    expect(after).toHaveAttribute('data-light');
    expect(after).toHaveAttribute('data-glare');
    expect(after).toHaveAttribute('data-shadow');
    expect(after).toHaveAttribute('data-disabled');
    expect(after).toHaveAttribute('data-track-window');
  });

  it('merges a consumer mod', () => {
    const { container } = render(<Parallax mod={{ mine: true }}>x</Parallax>);
    expect(getBoxes(container).root).toHaveAttribute('data-mine');
  });
});

describe('#72 perspective as any CSS value', () => {
  it('a string perspective while hovered, a string initialPerspective at rest', () => {
    const { container } = render(
      <Parallax perspective="40rem" initialPerspective="var(--p)">
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    expect(root.style.transform).toContain('perspective(var(--p))');
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transform).toContain('perspective(40rem)');
  });

  it('numbers as before', () => {
    const { container } = render(<Parallax perspective={800}>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transform).toContain('perspective(800px)');
  });
});

describe('#71 hoverTransitionDuration', () => {
  it('default: a third of transitionDuration while hovered', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transition).toBe('transform 100ms ease-out');
  });

  it('sets the moves of the card, layers, contentParallax children and compositor paths, not the return', () => {
    const { container } = render(
      <Parallax hoverTransitionDuration={40} contentParallax>
        <span data-testid="child">a</span>
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transition).toBe('transform 40ms ease-out');
    expect((container.querySelector('[data-testid="child"]') as HTMLElement).style.transition).toBe(
      'transform 40ms ease-out'
    );
    expect(
      (container.querySelector('.mantine-Parallax-root') as HTMLElement).style.getPropertyValue(
        '--parallax-move-duration'
      )
    ).toBe('40ms');
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(root.style.transition).toBe(
      'transform 300ms ease-out, background-position 300ms ease-out'
    );
  });

  it('reaches Parallax.Layer', () => {
    const { container } = render(
      <Parallax hoverTransitionDuration={0}>
        <Parallax.Layer>a</Parallax.Layer>
      </Parallax>
    );
    const { outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer.style.transition).toBe('transform 0ms ease-out');
  });
});

describe('#73 onHoverChange', () => {
  it('once per enter and once per leave of the wrapper, not on mount', () => {
    const onHoverChange = jest.fn();
    const { container } = render(<Parallax onHoverChange={onHoverChange}>x</Parallax>);
    const { outerBox } = getBoxes(container);
    expect(onHoverChange).not.toHaveBeenCalled();
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    act(() => {
      fireEvent.mouseMove(outerBox, { clientX: 10, clientY: 10 });
    });
    expect(onHoverChange).toHaveBeenCalledTimes(1);
    expect(onHoverChange).toHaveBeenLastCalledWith(true);
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(onHoverChange).toHaveBeenCalledTimes(2);
    expect(onHoverChange).toHaveBeenLastCalledWith(false);
  });

  it('for touch, keyboard focus and blur', () => {
    const onHoverChange = jest.fn();
    const { container } = render(
      <Parallax keyboardEnabled onHoverChange={onHoverChange}>
        x
      </Parallax>
    );
    const { outerBox } = getBoxes(container);
    act(() => {
      fireEvent.touchStart(outerBox);
    });
    act(() => {
      fireEvent.touchEnd(outerBox);
    });
    act(() => {
      fireEvent.focus(outerBox);
    });
    act(() => {
      fireEvent.blur(outerBox);
    });
    expect(onHoverChange.mock.calls).toEqual([[true], [false], [true], [false]]);
  });

  it('for the gyroscope', () => {
    const device = installDeviceOrientation();
    const onHoverChange = jest.fn();
    render(
      <Parallax gyroscopeEnabled onHoverChange={onHoverChange}>
        x
      </Parallax>
    );
    device.dispatch(10, 10);
    expect(onHoverChange).toHaveBeenCalledWith(true);
    device.restore();
  });

  it('when disabled turns on mid-hover', () => {
    const onHoverChange = jest.fn();
    const { container, rerender } = renderStable(
      <Parallax onHoverChange={onHoverChange}>x</Parallax>
    );
    act(() => {
      fireEvent.mouseEnter(getBoxes(container).outerBox);
    });
    rerender(
      <Parallax disabled onHoverChange={onHoverChange}>
        x
      </Parallax>
    );
    expect(onHoverChange.mock.calls).toEqual([[true], [false]]);
  });
});

describe('#70 trackWindow', () => {
  it('follows the pointer outside the card, clamped to the edge angle', () => {
    const { container } = render(<Parallax trackWindow>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 1000, clientY: -500 });
    });
    frames.flush();
    expect(root).toHaveAttribute('data-active');
    expect(root.style.transform).toContain('rotateX(20deg)');
    expect(root.style.transform).toContain('rotateY(20deg)');
    expect(root).toHaveAttribute('data-track-window');
  });

  it('positive control: without it, a window move does nothing', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 1000, clientY: -500 });
    });
    frames.flush();
    expect(root).not.toHaveAttribute('data-active');
  });

  it("'viewport' measures against half the viewport", () => {
    const { container } = render(<Parallax trackWindow="viewport">x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    // jsdom's viewport is 1024 × 768; the card's centre is at (100, 50)
    act(() => {
      fireEvent.mouseMove(window, { clientX: 100 + 256, clientY: 50 });
    });
    frames.flush();
    expect(root.style.transform).toContain('rotateY(10deg)');
    expect(root.style.transform).toContain('rotateX(0deg)');
  });

  it('works with maxRotation, invertRotation and Parallax.Layer', () => {
    const { container } = render(
      <Parallax trackWindow maxRotation={15} invertRotation>
        <Parallax.Layer shift={10}>a</Parallax.Layer>
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 1000, clientY: 50 });
    });
    frames.flush();
    expect(root.style.transform).toContain('rotateY(-15deg)');
    // maxRotation is the edge the card reaches: the layer travels its full shift there
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer.style.transform).toContain('translateX(-10px)');
    expect(root.style.getPropertyValue('--parallax-ratio-x')).toBe('-1');
  });

  it('hoverScale only over the card; the follow outside the card uses transitionDuration', () => {
    const { container } = render(
      <Parallax trackWindow hoverScale={1.1}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 1000, clientY: 50 });
    });
    frames.flush();
    expect(root.style.transform).not.toContain('scale');
    expect(root.style.transition).toBe('transform 300ms ease-out');
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transform).toContain('scale(1.1)');
    expect(root.style.transition).toBe('transform 100ms ease-out');
    // Leaving the card does not reset it while tracking (relatedTarget: the page, not outside the window)
    act(() => {
      fireEvent.mouseLeave(outerBox, { relatedTarget: document.body });
    });
    expect(root).toHaveAttribute('data-active');
  });

  it('returns to rest when the pointer leaves the window', () => {
    const { container } = render(<Parallax trackWindow>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 1000, clientY: 50 });
    });
    frames.flush();
    act(() => {
      fireEvent.mouseOut(window, { relatedTarget: null });
    });
    expect(root).not.toHaveAttribute('data-active');
    expect(root.style.transform).toContain('rotateY(0deg)');
  });

  it('removes the listener on unmount and when the prop turns off; none while disabled', () => {
    const add = jest.spyOn(window, 'addEventListener');
    const remove = jest.spyOn(window, 'removeEventListener');
    const moves = (spy: jest.SpyInstance) =>
      spy.mock.calls.filter(([type]) => type === 'mousemove').length;

    const { rerender, unmount } = renderStable(<Parallax trackWindow>x</Parallax>);
    expect(moves(add)).toBe(1);
    rerender(<Parallax trackWindow={false}>x</Parallax>);
    expect(moves(remove)).toBe(1);
    rerender(<Parallax trackWindow>x</Parallax>);
    expect(moves(add)).toBe(2);
    unmount();
    expect(moves(remove)).toBe(2);

    add.mockClear();
    render(
      <Parallax trackWindow disabled>
        x
      </Parallax>
    );
    expect(moves(add)).toBe(0);
    add.mockRestore();
    remove.mockRestore();
  });

  it('none under reduced motion', () => {
    const restore = mockReducedMotion();
    const add = jest.spyOn(window, 'addEventListener');
    render(<Parallax trackWindow>x</Parallax>);
    expect(add.mock.calls.filter(([type]) => type === 'mousemove').length).toBe(0);
    add.mockRestore();
    restore();
  });

  it('still at most one frame per move', () => {
    const { container } = render(<Parallax trackWindow>x</Parallax>);
    const { outerBox } = getBoxes(container);
    stubRect(outerBox);
    act(() => {
      fireEvent.mouseEnter(outerBox);
      fireEvent.mouseMove(outerBox, { clientX: 10, clientY: 10 });
      fireEvent.mouseMove(window, { clientX: 20, clientY: 10 });
      fireEvent.mouseMove(window, { clientX: 30, clientY: 10 });
    });
    expect(frames.pending()).toBe(1);
  });
});

describe('#81 Parallax.Layer shift and z', () => {
  function tiltBy(outerBox: HTMLElement, presses: number) {
    act(() => {
      fireEvent.focus(outerBox);
    });
    for (let i = 0; i < presses; i += 1) {
      act(() => {
        fireEvent.keyDown(outerBox, { key: 'ArrowRight' });
      });
    }
  }

  it('without shift and z, transforms as before', () => {
    const { container } = render(
      <Parallax keyboardEnabled>
        <Parallax.Layer depth={2}>a</Parallax.Layer>
      </Parallax>
    );
    tiltBy(getBoxes(container).outerBox, 1);
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    expect(layer.style.transform).toBe('translateX(10px) translateY(0px)');
  });

  it.each([20, 40, 80])(
    'with shift, depth × shift px at the edge for threshold %i, clamped beyond',
    (threshold) => {
      const { container } = render(
        <Parallax keyboardEnabled threshold={threshold} keyboardStep={threshold / 2}>
          <Parallax.Layer depth={0.5} shift={20}>
            a
          </Parallax.Layer>
        </Parallax>
      );
      const { outerBox } = getBoxes(container);
      const layer = () => container.querySelector('.mantine-Parallax-layer') as HTMLElement;
      tiltBy(outerBox, 1);
      expect(layer().style.transform).toBe('translateX(10px) translateY(0px)');
      tiltBy(outerBox, 1);
      expect(layer().style.transform).toBe('translateX(10px) translateY(0px)');
    }
  );

  it('z lifts the layer and turns on preserve-3d on the content only while mounted', () => {
    function Tree({ lifted }: { lifted: boolean }) {
      return (
        <Parallax>
          {lifted && <Parallax.Layer z={40}>a</Parallax.Layer>}
          <Parallax.Layer>b</Parallax.Layer>
        </Parallax>
      );
    }
    const { container, rerender } = renderStable(<Tree lifted={false} />);
    const content = () => container.querySelector('.mantine-Parallax-content') as HTMLElement;
    // jsdom does not know transform-style: React's assignment is readable, its absence is undefined
    expect(content().style.transformStyle).toBeFalsy();
    rerender(<Tree lifted />);
    expect(content().style.transformStyle).toBe('preserve-3d');
    const layers = container.querySelectorAll('.mantine-Parallax-layer');
    expect((layers[0] as HTMLElement).style.transform).toBe(
      'translateX(0px) translateY(0px) translateZ(40px)'
    );
    rerender(<Tree lifted={false} />);
    expect(content().style.transformStyle).toBeFalsy();
  });
});

describe('#80 light on the compositor', () => {
  it("'transform' writes no gradient string per frame, only variables", () => {
    const { container } = render(
      <Parallax lightEffect lightMotion="transform">
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    expect(light).toHaveAttribute('data-motion', 'transform');
    expect(light.style.getPropertyValue('--parallax-light-gradient')).toContain('radial-gradient');
    hoverAt(outerBox, 150, 25);
    expect(light.style.background).toBe('');
    expect(light.style.backgroundImage).toBe('');
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('75');
    expect(root.style.getPropertyValue('--parallax-pointer-y')).toBe('25');
  });

  it("at the centre, 'transform' draws the same stops as 'background'", () => {
    const { container } = render(
      <Parallax lightEffect lightMotion="transform" lightIntensity={0.2} lightSize={50}>
        x
      </Parallax>
    );
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    // On a layer twice the card's size, half the stops reach the same distance
    expect(light.style.getPropertyValue('--parallax-light-gradient')).toBe(
      'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, .1) 10%, rgba(255,255,255,0) 25%)'
    );
  });

  it('linear: a direction for the band', () => {
    const { container } = render(
      <Parallax
        lightEffect
        lightMotion="transform"
        lightGradientType="linear"
        lightGradientAngle={90}
      >
        x
      </Parallax>
    );
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    expect(light.style.getPropertyValue('--parallax-light-dir-x')).toBe('1');
    expect(light.style.getPropertyValue('--parallax-light-dir-y')).toBe('0');
  });

  // jsdom drops every gradient it is given, so the 'background' gradient itself is checked in the
  // browser; here, that the default keeps the motion attribute and draws no compositor layer.
  it("'background' is the default", () => {
    const { container } = render(<Parallax lightEffect>x</Parallax>);
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    expect(light).toHaveAttribute('data-motion', 'background');
    expect(light.style.getPropertyValue('--parallax-light-gradient')).toBe('');
  });
});

describe('#82 glare types', () => {
  it('band is unchanged by default', () => {
    const { container } = render(<Parallax glareEffect>x</Parallax>);
    const glare = container.querySelector('.mantine-Parallax-glare') as HTMLElement;
    expect(glare).toHaveAttribute('data-type', 'band');
    expect(glare.style.opacity).toBe('0');
    expect(glare.style.transition).toBe('opacity 300ms ease-out, background 100ms ease-out');
  });

  it.each(['spot', 'sheen'] as const)('%s: only variables change per frame', (glareType) => {
    const { container } = render(
      <Parallax glareEffect glareType={glareType} glareColor="red">
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const glare = container.querySelector('.mantine-Parallax-glare') as HTMLElement;
    expect(glare).toHaveAttribute('data-type', glareType);
    hoverAt(outerBox, 200, 0);
    expect(glare.style.background).toBe('');
    expect(glare.style.opacity).toBe('');
    expect(root.style.getPropertyValue('--parallax-ratio-x')).toBe('1');
    expect(root.style.getPropertyValue('--parallax-ratio-y')).toBe('-1');
    expect(root.style.getPropertyValue('--parallax-glare-color')).toContain(
      'var(--mantine-color-red'
    );
  });
});

describe('#82 glare colour default', () => {
  it('unset: no colour variable, so spot and sheen fall back to white in CSS', () => {
    const { container } = render(
      <Parallax glareEffect glareType="spot">
        x
      </Parallax>
    );
    expect(getBoxes(container).root.style.getPropertyValue('--parallax-glare-color')).toBe('');
  });

  it('positive control: set, the variable carries it', () => {
    const { container } = render(
      <Parallax glareEffect glareType="spot" glareColor="rgba(255, 0, 0, 0.5)">
        x
      </Parallax>
    );
    expect(getBoxes(container).root.style.getPropertyValue('--parallax-glare-color')).toBe(
      'rgba(255, 0, 0, 0.5)'
    );
  });
});

describe('#83 touchAction', () => {
  it('default none while touch is on; none set when off or disabled', () => {
    const { container, rerender } = render(<Parallax>x</Parallax>);
    expect(getBoxes(container).outerBox.style.touchAction).toBe('none');
    rerender(<Parallax touchEnabled={false}>x</Parallax>);
    expect(getBoxes(container).outerBox.style.touchAction).toBe('');
    rerender(<Parallax disabled>x</Parallax>);
    expect(getBoxes(container).outerBox.style.touchAction).toBe('');
  });

  it('pan-y lands on the wrapper', () => {
    const { container } = render(<Parallax touchAction="pan-y">x</Parallax>);
    expect(getBoxes(container).outerBox.style.touchAction).toBe('pan-y');
  });
});

describe('#84 shadowElevation', () => {
  it('unset: the box-shadow as before', () => {
    const { container } = render(<Parallax shadowEffect>x</Parallax>);
    expect(getBoxes(container).root.style.boxShadow).toBe('0px 0px 30px rgba(0, 0, 0, 0.4)');
  });

  it('set: below the card at rest, deeper while active, colours from variables', () => {
    const { container } = render(
      <Parallax shadowEffect shadowElevation={14}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const rest = root.style.boxShadow;
    // Multiples of the elevation: at 14, y 14, blur 30 + 5.6, spread -9.8; ambient 2 / 6.3
    expect(rest).toBe(
      '0px 14px 35.6px -9.8px var(--parallax-shadow-color), 0 2px 6.3px -1px var(--parallax-shadow-ambient)'
    );
    expect(root.style.getPropertyValue('--parallax-shadow-color')).toBe('');
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.boxShadow).toContain('0px 22.4px 49.6px -9.8px');
    // It lifts over the move duration instead of snapping in
    expect(root.style.transition).toBe('transform 100ms ease-out, box-shadow 100ms ease-out');
  });

  it('small and large elevations keep the key shadow visible below the card', () => {
    const { container, rerender } = renderStable(
      <Parallax shadowEffect shadowElevation={4}>
        x
      </Parallax>
    );
    const { root } = getBoxes(container);
    expect(root.style.boxShadow).toContain('0px 4px 31.6px -2.8px');
    rerender(
      <Parallax shadowEffect shadowElevation={28}>
        x
      </Parallax>
    );
    expect(root.style.boxShadow).toContain('0px 28px 41.2px -19.6px');
    expect(root.style.boxShadow).toContain('0 4px 12.6px -1px');
  });

  it('shadowColor still sets the colour', () => {
    const { container } = render(
      <Parallax shadowEffect shadowElevation={14} shadowColor="blue">
        x
      </Parallax>
    );
    expect(getBoxes(container).root.style.getPropertyValue('--parallax-shadow-color')).toContain(
      'var(--mantine-color-blue'
    );
  });
});

describe('#85 wrapper selector and keys for the light', () => {
  it('wrapper selector with a static class, classNames and styles', () => {
    const { container } = render(
      <Parallax classNames={{ wrapper: 'ring' }} styles={{ wrapper: { color: 'red' } }}>
        x
      </Parallax>
    );
    const { outerBox } = getBoxes(container);
    expect(outerBox).toHaveClass('mantine-Parallax-wrapper');
    expect(outerBox).toHaveClass('ring');
    expect(outerBox.style.color).toBe('red');
    // position comes from the CSS module, so styles.wrapper can override it
    expect(outerBox.style.position).toBe('');
  });

  it('styles.wrapper overrides the static position', () => {
    const { container } = render(
      <Parallax styles={{ wrapper: { position: 'sticky' } }}>x</Parallax>
    );
    expect(getBoxes(container).outerBox.style.position).toBe('sticky');
  });

  it('arrow keys move the light and the glare', () => {
    const { container } = render(
      <Parallax keyboardEnabled lightEffect glareEffect>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.focus(outerBox);
    });
    act(() => {
      fireEvent.keyDown(outerBox, { key: 'ArrowRight' });
    });
    // Light and glare draw from this position (their gradients are checked in the browser: jsdom
    // drops gradients); before, the keys left it at the centre
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('60');
    expect(root.style.getPropertyValue('--parallax-pointer-y')).toBe('50');
  });
});

describe('#86 enterTransitionDuration', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('unset: as before', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transition).toBe('transform 100ms ease-out');
  });

  it('the card and the layers use it right after enter, then the move duration', () => {
    const { container } = render(
      <Parallax enterTransitionDuration={250}>
        <Parallax.Layer>a</Parallax.Layer>
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const layer = container.querySelector('.mantine-Parallax-layer') as HTMLElement;
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transition).toBe('transform 250ms ease-out');
    expect(layer.style.transition).toBe('transform 250ms ease-out');
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(root.style.transition).toBe('transform 100ms ease-out');
    expect(layer.style.transition).toBe('transform 100ms ease-out');
  });

  it('no effect with springEffect', () => {
    const { container } = render(
      <Parallax enterTransitionDuration={250} springEffect>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root.style.transition).toBe('background-position 300ms ease-out');
  });
});

describe('#87 live variables, data-active, restyling', () => {
  it('the four live variables and data-active are present and update', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('50');
    expect(root.style.getPropertyValue('--parallax-ratio-x')).toBe('0');
    expect(root).not.toHaveAttribute('data-active');
    hoverAt(outerBox, 50, 75);
    expect(root).toHaveAttribute('data-active');
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('25');
    expect(root.style.getPropertyValue('--parallax-pointer-y')).toBe('75');
    expect(root.style.getPropertyValue('--parallax-ratio-x')).toBe('-0.5');
    expect(root.style.getPropertyValue('--parallax-ratio-y')).toBe('0.5');
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(root).not.toHaveAttribute('data-active');
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('50');
  });

  it('classNames reach the glare and the light', () => {
    const { container } = render(
      <Parallax lightEffect glareEffect classNames={{ glare: 'g', light: 'l' }}>
        x
      </Parallax>
    );
    expect(container.querySelector('.mantine-Parallax-glare')).toHaveClass('g');
    expect(container.querySelector('.mantine-Parallax-light')).toHaveClass('l');
  });

  it('the content wrapper keeps no inline layout', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const content = container.querySelector('.mantine-Parallax-content') as HTMLElement;
    expect(content.getAttribute('style')).toBeNull();
  });
});

describe('#88 reducedMotionFeedback', () => {
  let restore: () => void;
  beforeEach(() => {
    restore = mockReducedMotion();
  });
  afterEach(() => restore());

  it('off: under reduced motion the card stays inert', () => {
    const { container } = render(<Parallax glareEffect>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root).not.toHaveAttribute('data-active');
    expect(root.style.transition).toBe('none');
  });

  it('on: hovering changes only opacity and shadow; the transform stays at rest', () => {
    const { container } = render(
      <Parallax reducedMotionFeedback glareEffect shadowEffect hoverScale={1.1}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const restTransform = root.style.transform;
    const restShadow = root.style.boxShadow;
    hoverAt(outerBox, 200, 0);
    expect(root).toHaveAttribute('data-active');
    expect(root.style.transform).toBe(restTransform);
    expect(root.style.boxShadow).not.toBe(restShadow);
    expect(root.style.boxShadow).toContain('0px 0px 45px');
    const glare = container.querySelector('.mantine-Parallax-glare') as HTMLElement;
    expect(glare.style.opacity).toBe('0.4');
    expect(glare.style.transition).toBe('opacity 300ms ease-out');
    expect(root.style.getPropertyValue('--parallax-pointer-x')).toBe('50');
  });

  it('on: focus activates without moving, onHoverChange as usual', () => {
    const onHoverChange = jest.fn();
    const { container } = render(
      <Parallax reducedMotionFeedback keyboardEnabled onHoverChange={onHoverChange}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.focus(outerBox);
    });
    act(() => {
      fireEvent.keyDown(outerBox, { key: 'ArrowUp' });
    });
    expect(root.style.transform).toContain('rotateX(0deg)');
    expect(onHoverChange).toHaveBeenCalledWith(true);
  });
});

describe('ParallaxProvider value from 4.0', () => {
  it('a hand-built provider value without the 4.1.0 fields still renders a layer', () => {
    const { container } = render(
      <ParallaxProvider
        value={{
          rotation: { x: 10, y: 10 },
          isHovering: true,
          perspectiveValue: '1000px',
          hoverDuration: 100,
          restDuration: 300,
          transitionEasing: 'ease-out',
          prefersReducedMotion: false,
          springEffect: false,
        }}
      >
        <ParallaxLayer depth={2} z={10}>
          layer
        </ParallaxLayer>
      </ParallaxProvider>
    );
    const layer = container.querySelector('div[style*="translateX"]') as HTMLElement;
    expect(layer).not.toBeNull();
    expect(layer.style.transform).toBe('translateX(20px) translateY(-20px) translateZ(10px)');
  });
});

describe('review fixes', () => {
  it('a Parallax.Layer passed as stable children restyles when classNames change', () => {
    const layer = <Parallax.Layer depth={1}>x</Parallax.Layer>;
    function Host({ cls }: { cls: string }) {
      return <Parallax classNames={{ layer: cls }}>{layer}</Parallax>;
    }
    const { container, rerender } = renderStable(<Host cls="layer-off" />);
    expect(container.querySelector('.layer-off')).toBeTruthy();
    rerender(<Host cls="layer-on" />);
    expect(container.querySelector('.layer-on')).toBeTruthy();
    expect(container.querySelector('.layer-off')).toBeNull();
  });

  it('threshold 0 writes ratios of 0, not NaN', () => {
    const { container } = render(<Parallax threshold={0}>x</Parallax>);
    const { root } = getBoxes(container);
    expect(root.style.getPropertyValue('--parallax-ratio-x')).toBe('0');
    expect(root.style.getPropertyValue('--parallax-ratio-y')).toBe('0');
  });

  it('trackWindow with reducedMotionFeedback under reduced motion still answers a hover', () => {
    const restore = mockReducedMotion();
    try {
      const { container } = render(
        <Parallax trackWindow reducedMotionFeedback>
          x
        </Parallax>
      );
      const { root, outerBox } = getBoxes(container);
      act(() => {
        fireEvent.mouseEnter(outerBox);
      });
      expect(root).toHaveAttribute('data-active');
      expect(root.style.transform).toContain('rotateX(0deg)');
      act(() => {
        fireEvent.mouseLeave(outerBox, { relatedTarget: document.body });
      });
      expect(root).not.toHaveAttribute('data-active');
    } finally {
      restore();
    }
  });
});

describe('keys as in 4.0: an onKeyDown prop on the wrapper', () => {
  it('a child that stops a key keeps it; the wrapper itself still tilts', () => {
    const { container, getByTestId } = render(
      <Parallax keyboardEnabled>
        <input data-testid="field" onKeyDown={(e) => e.stopPropagation()} />
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    let notPrevented = true;
    act(() => {
      notPrevented = fireEvent.keyDown(getByTestId('field'), { key: 'ArrowRight' });
    });
    expect(notPrevented).toBe(true);
    expect(root.style.transform).toContain('rotateY(0deg)');
    act(() => {
      fireEvent.keyDown(outerBox, { key: 'ArrowRight' });
    });
    expect(root.style.transform).toContain('rotateY(5deg)');
  });

  it('an ancestor that stops the key does not take it from the card', () => {
    const { container } = render(
      <div role="presentation" onKeyDown={(e) => e.stopPropagation()}>
        <Parallax keyboardEnabled>x</Parallax>
      </div>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.keyDown(outerBox, { key: 'ArrowRight' });
    });
    expect(root.style.transform).toContain('rotateY(5deg)');
  });

  it('binds no native key listener on the document', () => {
    const add = jest.spyOn(document, 'addEventListener');
    render(<Parallax keyboardEnabled>x</Parallax>);
    expect(add.mock.calls.map(([type]) => type)).not.toContain('keydown');
    add.mockRestore();
  });
});

describe('round 3: 4.0 parity', () => {
  it('light and glare keep their geometry with unstyled', () => {
    const { container } = render(
      <Parallax unstyled lightEffect glareEffect>
        x
      </Parallax>
    );
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    const glare = container.querySelector('.mantine-Parallax-glare') as HTMLElement;
    expect(light.style.position).toBe('absolute');
    expect(glare.style.position).toBe('absolute');
    expect(light.style.pointerEvents).toBe('none');
  });

  it('keys from a portal opened inside the card leave it alone', () => {
    const { container } = render(
      <Parallax keyboardEnabled>
        <Portal>
          <input data-testid="portal-field" />
        </Portal>
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.keyDown(screen.getByTestId('portal-field'), { key: 'ArrowRight' });
    });
    expect(root.style.transform).toContain('rotateY(0deg)');
    // Positive control: the same key on the card tilts it
    act(() => {
      fireEvent.keyDown(outerBox, { key: 'ArrowRight' });
    });
    expect(root.style.transform).toContain('rotateY(5deg)');
  });

  it('a child focused by autoFocus activates the card on mount', () => {
    const { container } = render(
      <Parallax keyboardEnabled>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
        <input autoFocus />
      </Parallax>
    );
    expect(getBoxes(container).root).toHaveAttribute('data-active');
  });

  it('with no focus inside, mounting leaves the card at rest', () => {
    const { container } = render(
      <Parallax keyboardEnabled>
        <input />
      </Parallax>
    );
    expect(getBoxes(container).root).not.toHaveAttribute('data-active');
  });

  it('an ancestor sees a handled key as default-prevented, as in 4.0', () => {
    let seen: boolean[] = [];
    const { container } = render(
      <div
        role="presentation"
        onKeyDown={(e) => {
          seen = [e.defaultPrevented, e.isDefaultPrevented()];
        }}
      >
        <Parallax keyboardEnabled>x</Parallax>
      </div>
    );
    act(() => {
      fireEvent.keyDown(getBoxes(container).outerBox, { key: 'ArrowRight' });
    });
    expect(seen).toEqual([true, true]);
  });
});

describe('#49 smooth in Safari', () => {
  let transitions: ReturnType<typeof installTransitions>;
  beforeEach(() => {
    transitions = installTransitions();
  });
  afterEach(() => {
    transitions.restore();
  });

  it('starts the transitions of the card and everything in it on every move', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { outerBox } = getBoxes(container);
    hoverAt(outerBox, 150, 50);
    const first = transitions.last();
    expect(transitions.calls.at(-1)).toEqual({ element: outerBox, subtree: true });
    expect(first.startTime).toBe(1000);

    const count = transitions.calls.length;
    act(() => {
      fireEvent.mouseMove(outerBox, { clientX: 160, clientY: 50 });
    });
    frames.flush();
    expect(transitions.calls.length).toBeGreaterThan(count);
    expect(transitions.last()).not.toBe(first);
    expect(transitions.last().startTime).toBe(1000);
  });

  it('leaves the mount, the activation and the return to rest alone', () => {
    const { container } = render(<Parallax>x</Parallax>);
    const { root, outerBox } = getBoxes(container);
    act(() => {
      fireEvent.mouseEnter(outerBox);
    });
    expect(root).toHaveAttribute('data-active');
    expect(transitions.calls).toHaveLength(0);
    hoverAt(outerBox, 150, 50);
    const count = transitions.calls.length;
    expect(count).toBeGreaterThan(0);
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(root).not.toHaveAttribute('data-active');
    expect(transitions.calls).toHaveLength(count);
  });

  it('the light and the band glare carry no gradient transition while they follow the pointer', () => {
    const { container } = render(
      <Parallax lightEffect glareEffect>
        x
      </Parallax>
    );
    const { outerBox } = getBoxes(container);
    const light = container.querySelector('.mantine-Parallax-light') as HTMLElement;
    const glare = container.querySelector('.mantine-Parallax-glare') as HTMLElement;
    const rest = {
      light: 'background 300ms ease-out, opacity 300ms ease-out',
      glare: 'opacity 300ms ease-out, background 100ms ease-out',
    };
    expect(light.style.transition).toBe(rest.light);
    expect(glare.style.transition).toBe(rest.glare);
    hoverAt(outerBox, 150, 50);
    expect(light.style.transition).toBe('opacity 300ms ease-out');
    expect(glare.style.transition).toBe('opacity 300ms ease-out');
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(light.style.transition).toBe(rest.light);
    expect(glare.style.transition).toBe(rest.glare);
  });
});

describe('springEffect on the return to rest', () => {
  const rotateY = (root: HTMLElement) =>
    Number(root.style.transform.match(/rotateY\((.+?)deg\)/)?.[1]);

  it.each([
    ['the flat pose', 0],
    ['a tilted pose at rest', 12],
  ])('springs back to %s instead of snapping', (_name, initialRotationY) => {
    const { container } = render(
      <Parallax springEffect initialRotationY={initialRotationY}>
        x
      </Parallax>
    );
    const { root, outerBox } = getBoxes(container);
    const atRest = root.style.transform;
    hoverAt(outerBox, 200, 50);
    frames.flush(120);
    expect(rotateY(root)).toBeCloseTo(20, 1);

    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    expect(rotateY(root)).toBeCloseTo(20, 1);
    frames.flush(6);
    expect(rotateY(root)).toBeGreaterThan(initialRotationY + 1);
    expect(rotateY(root)).toBeLessThan(20);
    frames.flush(300);
    expect(root.style.transform).toBe(atRest);
    expect(frames.pending()).toBe(0);
  });

  /** Leaves a card turned 20 degrees and lets the spring bring it part of the way back. */
  function leaveMidway(ui: React.ReactElement) {
    const view = renderStable(ui);
    const { root, outerBox } = getBoxes(view.container);
    hoverAt(outerBox, 200, 50);
    frames.flush(120);
    act(() => {
      fireEvent.mouseLeave(outerBox);
    });
    frames.flush(6);
    expect(Math.abs(rotateY(root))).toBeGreaterThan(1);
    return { ...view, root };
  }

  it('ends the return when springEffect turns off, and stays at rest when it turns on again', () => {
    const onRotationChange = jest.fn();
    const card = (springEffect: boolean) => (
      <Parallax springEffect={springEffect} onRotationChange={onRotationChange}>
        x
      </Parallax>
    );
    const { root, rerender } = leaveMidway(card(true));
    rerender(card(false));
    expect(rotateY(root)).toBe(0);
    expect(onRotationChange).toHaveBeenLastCalledWith({
      rotateX: 0,
      rotateY: 0,
      isHovering: false,
    });
    rerender(card(true));
    frames.flush(10);
    expect(rotateY(root)).toBe(0);
  });

  it('stops moving the card when reduced motion turns on', () => {
    const reducedMotion = switchableReducedMotion();
    try {
      const { root } = leaveMidway(<Parallax springEffect>x</Parallax>);
      reducedMotion.set(true);
      expect(rotateY(root)).toBe(0);
      expect(frames.pending()).toBe(0);
      // Turned off again before the spring would have settled: nothing resumes
      reducedMotion.set(false);
      frames.flush(3);
      expect(rotateY(root)).toBe(0);
    } finally {
      reducedMotion.restore();
    }
  });

  it('comes back to rest when the gyroscope turns off mid-spring', () => {
    const gyroscope = installDeviceOrientation();
    try {
      const card = (gyroscopeEnabled: boolean) => (
        <Parallax springEffect gyroscopeEnabled={gyroscopeEnabled}>
          x
        </Parallax>
      );
      const { container, rerender } = renderStable(card(true));
      const { root } = getBoxes(container);
      gyroscope.dispatch(10, 10);
      gyroscope.dispatch(10, 30);
      frames.flush(8);
      expect(rotateY(root)).toBeGreaterThan(1);
      rerender(card(false));
      frames.flush(300);
      expect(rotateY(root)).toBeCloseTo(0, 5);
      expect(root).not.toHaveAttribute('data-active');
      expect(frames.pending()).toBe(0);
    } finally {
      gyroscope.restore();
    }
  });

  it('keeps following the gyroscope when the mouse leaves, and rests when it turns off', () => {
    const gyroscope = installDeviceOrientation();
    try {
      const onRotationChange = jest.fn();
      const onHoverChange = jest.fn();
      const card = (gyroscopeEnabled: boolean) => (
        <Parallax
          gyroscopeEnabled={gyroscopeEnabled}
          onRotationChange={onRotationChange}
          onHoverChange={onHoverChange}
        >
          x
        </Parallax>
      );
      const { container, rerender } = renderStable(card(true));
      const { root, outerBox } = getBoxes(container);
      gyroscope.dispatch(10, 10);
      gyroscope.dispatch(10, 25);
      const pose = rotateY(root);
      expect(pose).toBe(15);
      // A tap on the card, then one outside it
      hoverAt(outerBox, 20, 50);
      frames.flush(1);
      expect(rotateY(root)).not.toBe(pose);
      act(() => {
        fireEvent.mouseLeave(outerBox);
      });
      expect(rotateY(root)).toBe(pose);
      expect(root).toHaveAttribute('data-active');
      gyroscope.dispatch(10, 20);
      expect(rotateY(root)).toBe(10);
      expect(onHoverChange.mock.calls).toEqual([[true]]);
      rerender(card(false));
      expect(onRotationChange).toHaveBeenLastCalledWith({
        rotateX: 0,
        rotateY: 0,
        isHovering: false,
      });
    } finally {
      gyroscope.restore();
    }
  });
});
