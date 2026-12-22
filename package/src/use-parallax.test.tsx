import { fireEvent, render } from '@testing-library/react';
import React, { act } from 'react';
import {
  installDeviceOrientation,
  installFrameQueue,
  installTransitions,
  stubRect,
  switchableReducedMotion,
  type FrameQueue,
} from './test-utils';
import { useParallax, type UseParallaxOptions } from './use-parallax';

// The hook on plain markup, with no Parallax and no MantineProvider around it

function Card(props: UseParallaxOptions) {
  const { ref, rotateX, rotateY, isActive, source, pointerX, pointerY } =
    useParallax<HTMLButtonElement>(props);
  return (
    <button
      type="button"
      ref={ref}
      data-testid="card"
      data-active={isActive || undefined}
      data-source={source ?? ''}
      data-pointer={`${pointerX} ${pointerY}`}
      style={{ transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` }}
    />
  );
}

let frames: FrameQueue;
// Clean-ups a test registers for the globals it changes: they run even when it fails
const cleanups: (() => void)[] = [];
const afterThis = (fn: () => void) => cleanups.push(fn);
beforeEach(() => {
  frames = installFrameQueue();
});
afterEach(() => {
  frames.restore();
  cleanups.splice(0).forEach((fn) => fn());
});

describe('useParallax', () => {
  it('maps the pointer to a rotation on plain markup', () => {
    const { getByTestId } = render(<Card />);
    const card = getByTestId('card');
    stubRect(card);
    act(() => {
      fireEvent.mouseEnter(card);
    });
    act(() => {
      fireEvent.mouseMove(card, { clientX: 150, clientY: 25 });
    });
    frames.flush();
    expect(card).toHaveAttribute('data-active');
    expect(card).toHaveAttribute('data-source', 'pointer');
    expect(card).toHaveAttribute('data-pointer', '75 25');
    expect(card.style.transform).toBe('rotateX(10deg) rotateY(10deg)');

    act(() => {
      fireEvent.mouseLeave(card);
    });
    expect(card).not.toHaveAttribute('data-active');
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
  });

  it('honours threshold, invertRotation and maxRotation', () => {
    const { getByTestId } = render(<Card threshold={60} invertRotation maxRotation={12} />);
    const card = getByTestId('card');
    stubRect(card);
    act(() => {
      fireEvent.mouseEnter(card);
    });
    act(() => {
      fireEvent.mouseMove(card, { clientX: 200, clientY: 50 });
    });
    frames.flush();
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(-12deg)');
  });

  it('arrow keys with keyboardEnabled', () => {
    const { getByTestId } = render(<Card keyboardEnabled keyboardStep={4} />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(card);
    });
    expect(card).toHaveAttribute('data-source', 'keyboard');
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowUp' });
    });
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowLeft' });
    });
    expect(card.style.transform).toBe('rotateX(4deg) rotateY(-4deg)');
    act(() => {
      fireEvent.keyDown(card, { key: 'Escape' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
  });

  it('positive control for keys: without keyboardEnabled they do nothing', () => {
    const { getByTestId } = render(<Card />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowUp' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
  });

  it('a stubbed orientation event with gyroscopeEnabled', () => {
    const device = installDeviceOrientation();
    const { getByTestId } = render(<Card gyroscopeEnabled gyroscopeSensitivity={2} />);
    const card = getByTestId('card');
    device.dispatch(10, 10);
    device.dispatch(13, 8);
    expect(card).toHaveAttribute('data-source', 'gyroscope');
    expect(card.style.transform).toBe('rotateX(6deg) rotateY(-4deg)');
    device.restore();
  });

  it('calls onRotationChange and onHoverChange', () => {
    const onRotationChange = jest.fn();
    const onHoverChange = jest.fn();
    const { getByTestId } = render(
      <Card onRotationChange={onRotationChange} onHoverChange={onHoverChange} />
    );
    const card = getByTestId('card');
    stubRect(card);
    act(() => {
      fireEvent.mouseEnter(card);
    });
    act(() => {
      fireEvent.mouseMove(card, { clientX: 200, clientY: 50 });
    });
    frames.flush();
    expect(onHoverChange).toHaveBeenCalledWith(true);
    expect(onRotationChange).toHaveBeenLastCalledWith({
      rotateX: -0,
      rotateY: 20,
      isHovering: true,
    });
  });

  it('removes its listeners on unmount', () => {
    const { getByTestId, unmount } = render(<Card keyboardEnabled />);
    const card = getByTestId('card');
    const remove = jest.spyOn(card, 'removeEventListener');
    const removeFromDocument = jest.spyOn(document, 'removeEventListener');
    unmount();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(
      expect.arrayContaining(['mouseenter', 'mousemove', 'touchmove', 'focusin', 'focusout'])
    );
    expect(removeFromDocument.mock.calls.map(([type]) => type)).toContain('keydown');
    removeFromDocument.mockRestore();
  });

  it('removes the very callbacks it added', () => {
    const { getByTestId, unmount } = render(<Card />);
    const card = getByTestId('card');
    // The listeners are bound in an effect after the first render: rebind on a fresh element
    unmount();
    const added = new Map<string, unknown>();
    const removed = new Map<string, unknown>();
    const proto = HTMLElement.prototype;
    const add = jest.spyOn(proto, 'addEventListener').mockImplementation(function (
      this: HTMLElement,
      type: string,
      fn: unknown
    ) {
      if (this.dataset.testid === 'card') {
        added.set(type, fn);
      }
    });
    const remove = jest.spyOn(proto, 'removeEventListener').mockImplementation(function (
      this: HTMLElement,
      type: string,
      fn: unknown
    ) {
      if (this.dataset.testid === 'card') {
        removed.set(type, fn);
      }
    });
    render(<Card />).unmount();
    add.mockRestore();
    remove.mockRestore();
    expect(card).toBeTruthy();
    expect(added.size).toBeGreaterThan(5);
    added.forEach((fn, type) => expect(removed.get(type)).toBe(fn));
  });

  it('skips a frame measured on a hidden element instead of writing NaN', () => {
    const { getByTestId } = render(<Card trackWindow />);
    const card = getByTestId('card');
    stubRect(card, { width: 0, height: 0 });
    act(() => {
      fireEvent.mouseMove(window, { clientX: 0, clientY: 0 });
    });
    frames.flush();
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
    expect(card).toHaveAttribute('data-pointer', '50 50');

    // Positive control: the same move with a box tilts the card
    stubRect(card);
    act(() => {
      fireEvent.mouseMove(window, { clientX: 150, clientY: 25 });
    });
    frames.flush();
    expect(card.style.transform).toBe('rotateX(10deg) rotateY(10deg)');
  });

  it('a key cancels a pointer frame still queued', () => {
    const { getByTestId } = render(<Card keyboardEnabled />);
    const card = getByTestId('card');
    stubRect(card);
    act(() => {
      fireEvent.mouseEnter(card);
    });
    act(() => {
      fireEvent.mouseMove(card, { clientX: 150, clientY: 25 });
    });
    expect(frames.pending()).toBe(1);
    act(() => {
      fireEvent.keyDown(card, { key: 'Escape' });
    });
    frames.flush();
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
    expect(card).toHaveAttribute('data-source', 'keyboard');
  });

  it('each gyroscope angle takes its baseline from its own first reading', () => {
    const orientation = installDeviceOrientation();
    afterThis(() => orientation.restore());
    const { getByTestId } = render(<Card gyroscopeEnabled />);
    const card = getByTestId('card');
    orientation.dispatch(20, null);
    orientation.dispatch(20, 30);
    // gamma's first reading is 30: no turn yet
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
    orientation.dispatch(25, 36);
    expect(card.style.transform).toBe('rotateX(5deg) rotateY(6deg)');
  });

  it('a gyroscope permission granted after unmount attaches no listener', async () => {
    const orientation = installDeviceOrientation();
    let grant: (value: 'granted') => void = () => {};
    const ctor = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    ctor.requestPermission = () => new Promise((resolve) => (grant = resolve));
    afterThis(() => {
      delete ctor.requestPermission;
      orientation.restore();
    });
    const { getByTestId, unmount } = render(<Card gyroscopeEnabled />);
    act(() => {
      fireEvent.click(getByTestId('card'));
    });
    unmount();
    const add = jest.spyOn(window, 'addEventListener');
    await act(async () => {
      grant('granted');
    });
    expect(add.mock.calls.map(([type]) => type)).not.toContain('deviceorientation');
    add.mockRestore();
  });

  it('a permission granted while mounted attaches the listener', async () => {
    const orientation = installDeviceOrientation();
    let grant: (value: 'granted') => void = () => {};
    const ctor = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    ctor.requestPermission = () => new Promise((resolve) => (grant = resolve));
    afterThis(() => {
      delete ctor.requestPermission;
      orientation.restore();
    });
    const { getByTestId } = render(<Card gyroscopeEnabled />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.click(card);
    });
    await act(async () => {
      grant('granted');
    });
    orientation.dispatch(10, 10);
    orientation.dispatch(15, 12);
    expect(card.style.transform).toBe('rotateX(5deg) rotateY(2deg)');
  });

  it('reduced motion turning on mid-tilt returns the card to rest, still answering', () => {
    const motion = switchableReducedMotion();
    afterThis(() => motion.restore());
    const { getByTestId } = render(<Card keyboardEnabled reducedMotionFeedback />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(card);
    });
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(5deg)');
    motion.set(true);
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
    expect(card).toHaveAttribute('data-pointer', '50 50');
    expect(card).toHaveAttribute('data-active');
  });

  it('the return to rest under reduced motion is reported to onRotationChange', () => {
    const motion = switchableReducedMotion();
    afterThis(() => motion.restore());
    const onRotationChange = jest.fn();
    const { getByTestId } = render(
      <Card keyboardEnabled reducedMotionFeedback onRotationChange={onRotationChange} />
    );
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(card);
    });
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    expect(onRotationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ rotateX: 0, rotateY: 5 })
    );
    motion.set(true);
    expect(onRotationChange).toHaveBeenLastCalledWith({ rotateX: 0, rotateY: 0, isHovering: true });
  });

  it('a frame queued for one element is dropped when the ref moves to another', () => {
    function Swap({ which }: { which: 'a' | 'b' }) {
      const { ref, rotateX, rotateY } = useParallax<HTMLButtonElement>();
      const style = { transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` };
      return which === 'a' ? (
        <button key="a" type="button" ref={ref} data-testid="a" style={style} />
      ) : (
        <button key="b" type="button" ref={ref} data-testid="b" style={style} />
      );
    }
    const { getByTestId, rerender } = render(<Swap which="a" />);
    const a = getByTestId('a');
    stubRect(a);
    act(() => {
      fireEvent.mouseEnter(a);
    });
    act(() => {
      fireEvent.mouseMove(a, { clientX: 150, clientY: 25 });
    });
    rerender(<Swap which="b" />);
    frames.flush();
    expect(getByTestId('b').style.transform).toBe('rotateX(0deg) rotateY(0deg)');
  });

  it('binds no document listener without keyboardEnabled', () => {
    const add = jest.spyOn(document, 'addEventListener');
    render(<Card />);
    expect(add.mock.calls.map(([type]) => type)).not.toContain('keydown');
    add.mockRestore();
  });

  it('with invertRotation, the keys put the pointer where the mouse would for that pose', () => {
    const { getByTestId } = render(<Card keyboardEnabled invertRotation />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(card);
    });
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    // ArrowRight turns an inverted card the other way, as a pointer on the right does
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(-5deg)');
    expect(card).toHaveAttribute('data-pointer', '60 50');
  });

  it('works under React StrictMode without calling onHoverChange on mount', () => {
    const onHoverChange = jest.fn();
    render(
      <React.StrictMode>
        <Card onHoverChange={onHoverChange} />
      </React.StrictMode>
    );
    expect(onHoverChange).not.toHaveBeenCalled();
  });
});

// A card with focusable children, as a Parallax with keyboardEnabled wraps them
function Group(props: UseParallaxOptions) {
  const { ref, rotateX, rotateY, isActive } = useParallax<HTMLDivElement>({
    keyboardEnabled: true,
    ...props,
  });
  return (
    <div
      ref={ref}
      data-testid="card"
      data-active={isActive || undefined}
      style={{ transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` }}
    >
      <button type="button" data-testid="child">
        in
      </button>
      <input data-testid="field" onKeyDown={(e) => e.stopPropagation()} />
    </div>
  );
}

describe('useParallax with focusable children', () => {
  it('focus on a child activates the card, focus leaving the card returns it to rest', () => {
    const { getByTestId } = render(<Group />);
    const card = getByTestId('card');
    const child = getByTestId('child');
    act(() => {
      fireEvent.focus(child);
    });
    expect(card).toHaveAttribute('data-active');
    act(() => {
      fireEvent.keyDown(child, { key: 'ArrowRight' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(5deg)');
    act(() => {
      fireEvent.blur(child, { relatedTarget: document.body });
    });
    expect(card).not.toHaveAttribute('data-active');
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
  });

  it('focus moving between its own elements keeps the card active, with no exit and entry', () => {
    const onHoverChange = jest.fn();
    const { getByTestId } = render(<Group onHoverChange={onHoverChange} />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(getByTestId('child'));
    });
    act(() => {
      fireEvent.blur(getByTestId('child'), { relatedTarget: getByTestId('field') });
      fireEvent.focus(getByTestId('field'));
    });
    expect(card).toHaveAttribute('data-active');
    expect(onHoverChange.mock.calls).toEqual([[true]]);
  });

  it('a child that stops a key keeps it; the same key from another child tilts the card', () => {
    const { getByTestId } = render(<Group />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.focus(getByTestId('field'));
    });
    let notPrevented = true;
    act(() => {
      notPrevented = fireEvent.keyDown(getByTestId('field'), { key: 'ArrowRight' });
    });
    expect(notPrevented).toBe(true);
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');

    // Positive control: the same key from a child that lets it through
    act(() => {
      notPrevented = fireEvent.keyDown(getByTestId('child'), { key: 'ArrowRight' });
    });
    expect(notPrevented).toBe(false);
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(5deg)');
  });
});

describe('useParallax keys on the root', () => {
  it('skips a key that a listener earlier on the same root stopped (React on the document)', () => {
    const stop = (e: Event) => e.stopPropagation();
    document.addEventListener('keydown', stop);
    afterThis(() => document.removeEventListener('keydown', stop));
    const { getByTestId } = render(<Card keyboardEnabled />);
    const card = getByTestId('card');
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(0deg)');
    document.removeEventListener('keydown', stop);

    // Positive control: the same key once nothing stops it
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(5deg)');
  });

  it('works inside a closed shadow root', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    afterThis(() => host.remove());
    const shadow = host.attachShadow({ mode: 'closed' });
    const mount = document.createElement('div');
    shadow.appendChild(mount);
    const { getByTestId, unmount } = render(<Card keyboardEnabled />, {
      container: mount,
      baseElement: mount,
    });
    const card = getByTestId('card');
    act(() => {
      fireEvent.keyDown(card, { key: 'ArrowRight' });
    });
    expect(card.style.transform).toBe('rotateX(0deg) rotateY(5deg)');
    unmount();
  });
});

describe('useParallax and the transitions of your own styles', () => {
  function move(card: HTMLElement) {
    stubRect(card);
    act(() => {
      fireEvent.mouseEnter(card);
    });
    act(() => {
      fireEvent.mouseMove(card, { clientX: 150, clientY: 50 });
    });
    frames.flush();
  }

  it('starts only a transition that waits for its first frame', () => {
    const waiting = {
      pending: true,
      playState: 'running',
      currentTime: 0,
      timeline: { currentTime: 1000 },
    };
    const untouched = [
      { ...waiting, transitionProperty: 'color', pending: false, startTime: 400 },
      { ...waiting, transitionProperty: 'color', playState: 'paused', startTime: null },
      { ...waiting, transitionProperty: 'color', currentTime: 500, startTime: null },
      { ...waiting, transitionProperty: 'color', timeline: { currentTime: null }, startTime: null },
      { ...waiting, transitionProperty: 'color', timeline: null, startTime: null },
      { ...waiting, animationName: 'spin', startTime: null },
    ];
    const before = untouched.map((animation) => animation.startTime);
    const transitions = installTransitions(untouched);
    afterThis(transitions.restore);
    const { getByTestId } = render(<Card />);
    move(getByTestId('card'));
    expect(transitions.last().startTime).toBe(1000);
    expect(untouched.map((animation) => animation.startTime)).toEqual(before);
  });

  it('starts them when only the pointer changes, with the rotation held at maxRotation', () => {
    const transitions = installTransitions();
    afterThis(transitions.restore);
    const { getByTestId } = render(<Card maxRotation={2} />);
    const card = getByTestId('card');
    move(card);
    const { transform } = card.style;
    const count = transitions.calls.length;
    act(() => {
      fireEvent.mouseMove(card, { clientX: 180, clientY: 50 });
    });
    frames.flush();
    expect(card.style.transform).toBe(transform);
    expect(card).toHaveAttribute('data-pointer', '90 50');
    expect(transitions.calls.length).toBeGreaterThan(count);
  });

  it('leaves the transitions to the browser outside WebKit', () => {
    // jsdom answers as Safari does: the control is the test above
    expect(navigator.vendor).toBe('Apple Computer, Inc.');
    const vendor = jest.spyOn(navigator, 'vendor', 'get').mockReturnValue('Google Inc.');
    afterThis(() => vendor.mockRestore());
    const transitions = installTransitions();
    afterThis(transitions.restore);
    const { getByTestId } = render(<Card />);
    move(getByTestId('card'));
    expect(getByTestId('card').style.transform).toBe('rotateX(0deg) rotateY(10deg)');
    expect(transitions.calls).toHaveLength(0);
  });

  it('tilts where getAnimations is missing', () => {
    expect('getAnimations' in HTMLElement.prototype).toBe(false);
    const { getByTestId } = render(<Card />);
    move(getByTestId('card'));
    expect(getByTestId('card').style.transform).toBe('rotateX(0deg) rotateY(10deg)');
  });

  it('keeps starting them while the spring brings the pose back', () => {
    const transitions = installTransitions();
    afterThis(transitions.restore);
    const { getByTestId } = render(<Card springEffect />);
    const card = getByTestId('card');
    move(card);
    frames.flush(4);
    act(() => {
      fireEvent.mouseLeave(card);
    });
    const count = transitions.calls.length;
    frames.flush(3);
    expect(card).not.toHaveAttribute('data-active');
    expect(transitions.calls.length).toBeGreaterThan(count);
  });
});
