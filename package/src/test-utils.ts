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
        // The frames queued now run this round, unless an earlier one cancels them; frames they
        // queue wait for the next round
        const ids = [...queue.keys()];
        now += 16;
        act(() => {
          ids.forEach((id) => {
            const cb = queue.get(id);
            if (cb) {
              queue.delete(id);
              cb(now);
            }
          });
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

/** A `prefers-reduced-motion` that the test turns on and off, as the OS setting would. */
export function switchableReducedMotion() {
  const original = window.matchMedia;
  let on = false;
  const listeners = new Set<(event: { matches: boolean }) => void>();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query.includes('prefers-reduced-motion') && on;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_type: string, cb: (event: { matches: boolean }) => void) =>
      listeners.add(cb),
    removeEventListener: (_type: string, cb: (event: { matches: boolean }) => void) =>
      listeners.delete(cb),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return {
    set: (next: boolean) => {
      on = next;
      act(() => {
        listeners.forEach((cb) => cb({ matches: next }));
      });
    },
    restore: () => {
      window.matchMedia = original;
    },
  };
}

/**
 * jsdom has no animations: makes every element answer `getAnimations` with one transition the last
 * style change just created (pending, no start time), plus the given animations.
 */
export function installTransitions(others: object[] = []) {
  const proto = HTMLElement.prototype as any;
  const calls: { element: HTMLElement; subtree: boolean }[] = [];
  const pending = () => ({
    transitionProperty: 'transform',
    pending: true,
    playState: 'running',
    startTime: null as number | null,
    currentTime: 0,
    timeline: { currentTime: 1000 },
  });
  let created = pending();
  proto.getAnimations = function getAnimations(options?: { subtree?: boolean }) {
    calls.push({ element: this, subtree: !!options?.subtree });
    created = pending();
    return [created, ...others];
  };
  return {
    calls,
    /** The transition the last call returned. */
    last: () => created,
    restore: () => {
      delete proto.getAnimations;
    },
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
