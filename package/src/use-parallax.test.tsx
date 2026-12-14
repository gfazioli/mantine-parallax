import { fireEvent, render } from '@testing-library/react';
import React, { act } from 'react';
import {
  installDeviceOrientation,
  installFrameQueue,
  stubRect,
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
beforeEach(() => {
  frames = installFrameQueue();
});
afterEach(() => frames.restore());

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
      tabIndex={0}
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
