import { MantineProvider } from '@mantine/core';
import { render as rtlRender } from '@testing-library/react';
import React, { act } from 'react';

/**
 * Test helpers. jsdom has no layout and no frames: pointer tilt needs a stubbed rect and a frame
 * queue flushed by hand, so a test sees exactly the frames it asks for.
 */

export function getBoxes(container: HTMLElement) {
  // MantineProvider's <style> tags come first; take the inner root (the tilting card) and its
  // parent, the untilted wrapper that receives the input
  const root = container.querySelector('.mantine-Parallax-root') as HTMLElement;
  return { root, outerBox: root.parentElement as HTMLElement };
}

export function stubRect(
  el: HTMLElement,
  rect: { left?: number; top?: number; width?: number; height?: number } = {}
) {
  const { left = 0, top = 0, width = 200, height = 100 } = rect;
  el.getBoundingClientRect = () =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    }) as DOMRect;
}

export interface FrameQueue {
  /** Runs the queued frames, `times` rounds, each 16 ms after the previous. */
  flush: (times?: number) => void;
  /** Frames requested and not cancelled. */
  pending: () => number;
  restore: () => void;
}

export function installFrameQueue(): FrameQueue {
  let nextId = 1;
  let now = 0;
  const queue = new Map<number, FrameRequestCallback>();
  const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    const id = nextId++;
    queue.set(id, cb);
    return id;
  });
  const caf = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    queue.delete(id);
  });

  return {
    flush: (times = 1) => {
      for (let i = 0; i < times; i += 1) {
        const callbacks = [...queue.values()];
        queue.clear();
        now += 16;
        act(() => {
          callbacks.forEach((cb) => cb(now));
        });
      }
    },
    pending: () => queue.size,
    restore: () => {
      raf.mockRestore();
      caf.mockRestore();
    },
  };
}

/** Makes `prefers-reduced-motion: reduce` match until the returned function runs. */
export function mockReducedMotion() {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

/** Installs a DeviceOrientationEvent with no permission API and returns a dispatcher. */
export function installDeviceOrientation() {
  const hadIt = 'DeviceOrientationEvent' in window;
  if (!hadIt) {
    (window as any).DeviceOrientationEvent = class DeviceOrientationEvent extends Event {};
  }
  return {
    dispatch: (beta: number | null, gamma: number | null) => {
      const event = new Event('deviceorientation') as any;
      event.beta = beta;
      event.gamma = gamma;
      event.alpha = null;
      act(() => {
        window.dispatchEvent(event);
      });
    },
    restore: () => {
      if (!hadIt) {
        delete (window as any).DeviceOrientationEvent;
      }
    },
  };
}

/**
 * Renders inside a MantineProvider whose rerender keeps the tree: @mantine-tests/core's rerender
 * remounts it, which would hide every "when a prop changes" behaviour.
 */
export function renderStable(ui: React.ReactElement) {
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(MantineProvider, { env: 'test' }, children);
  return rtlRender(ui, { wrapper });
}
