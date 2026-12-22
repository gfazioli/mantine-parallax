import { clamp, useIsomorphicEffect, useReducedMotion } from '@mantine/hooks';
import { useCallback, useEffect, useRef, useState } from 'react';

/** The input that drives the rotation. */
export type ParallaxInputSource = 'pointer' | 'touch' | 'gyroscope' | 'keyboard';

export interface ParallaxRotationValues {
  rotateX: number;
  rotateY: number;
  isHovering: boolean;
}

export interface UseParallaxOptions {
  /** The full swing in degrees: the element turns ±threshold / 2 at its edges. @default 40 */
  threshold?: number;

  /** Clamps the rotation to this many degrees in any direction. */
  maxRotation?: number;

  /** Tilts away from the pointer instead of toward it. @default false */
  invertRotation?: boolean;

  /** Returns to rest when the input ends. @default true */
  resetOnLeave?: boolean;

  /** Ignores every input. @default false */
  disabled?: boolean;

  /** Tilts on a finger drag. @default true */
  touchEnabled?: boolean;

  /** Tilts with the device orientation (asks iOS 13+ for permission on the first click). @default false */
  gyroscopeEnabled?: boolean;

  /** Degrees of rotation per degree of device tilt. @default 1 */
  gyroscopeSensitivity?: number;

  /**
   * Arrow keys tilt, Escape resets; the element must be focusable. Keys are read where the
   * element's root (the document, or its shadow root) receives them, after React has dispatched
   * them: a child that stops a key's propagation keeps it, and so does an ancestor that stops it.
   * @default false
   */
  keyboardEnabled?: boolean;

  /** Degrees per arrow key press. @default 5 */
  keyboardStep?: number;

  /** Drives the rotation with a damped spring instead of jumping to each value. @default false */
  springEffect?: boolean;

  /** Spring stiffness. @default 150 */
  springStiffness?: number;

  /** Spring damping. @default 12 */
  springDamping?: number;

  /**
   * Follows the pointer anywhere on the page. `true` measures against the element's size and holds the
   * edge angle beyond it; `'viewport'` measures against half the viewport, so the angle grows across the page.
   * @default false
   */
  trackWindow?: boolean | 'viewport';

  /**
   * Under `prefers-reduced-motion: reduce`, inputs still activate the element (`isActive`), but the
   * rotation and the pointer stay at rest.
   * @default false
   */
  reducedMotionFeedback?: boolean;

  /** Called on every rotation update. */
  onRotationChange?: (values: ParallaxRotationValues) => void;

  /** Called when the element becomes active or inactive; not on mount. */
  onHoverChange?: (isHovering: boolean) => void;
}

export interface UseParallaxReturnValue<T extends HTMLElement = HTMLElement> {
  /** Ref callback: put it on the element that receives the input. */
  ref: (node: T | null) => void;

  /** Rotation around the X axis, in degrees. */
  rotateX: number;

  /** Rotation around the Y axis, in degrees. */
  rotateY: number;

  /** True while an input drives the element (hover, touch, focus, keys, gyroscope, window tracking). */
  isActive: boolean;

  /** True while the pointer is over the element. */
  isPointerOver: boolean;

  /** The input that last drove the element, `null` before the first. */
  source: ParallaxInputSource | null;

  /**
   * Pointer position over the element, 0 to 100 (50 at rest). A finger that drags past the edge
   * goes beyond that range, as the tilt does.
   */
  pointerX: number;

  /** Pointer position over the element, 0 to 100 (50 at rest). */
  pointerY: number;

  /** True when the user prefers reduced motion. */
  reducedMotion: boolean;
}

interface Point {
  x: number;
  y: number;
}

const REST_POINTER: Point = { x: 50, y: 50 };

/** Cancels the animation frame a ref holds, if any, and clears the ref. */
function cancelFrame(ref: { current: number }) {
  if (ref.current) {
    cancelAnimationFrame(ref.current);
    ref.current = 0;
  }
}

/**
 * Starts the transitions the last render created under `node`, in WebKit only. Safari resolves a new
 * transition's start time on its first frame, so one retargeted on every frame, as under a moving
 * pointer, never leaves its first value: the card stands still, then jumps (#49). The other engines
 * are left alone: they advance on their own, and starting many by hand costs Chromium frames.
 */
function startPendingTransitions(node: HTMLElement) {
  if (!navigator.vendor?.startsWith('Apple')) {
    return;
  }
  node.getAnimations?.({ subtree: true }).forEach((animation) => {
    const now = animation.timeline?.currentTime;
    if (
      'transitionProperty' in animation &&
      animation.pending &&
      animation.playState === 'running' &&
      // One paused and played again by its owner waits too, but keeps its progress
      animation.currentTime === 0 &&
      now != null
    ) {
      animation.startTime = now;
    }
  });
}

/** Light/glare position for a rotation that has no pointer (gyroscope, keyboard). */
function pointerFromRotation(rotateX: number, rotateY: number): Point {
  return {
    x: clamp(50 + rotateY * 2, 0, 100),
    y: clamp(50 - rotateX * 2, 0, 100),
  };
}

type OrientationPermission = 'pending' | 'requesting' | 'granted' | 'denied';

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/** How a component built on the hook takes the keys; not part of the public API. */
export interface ParallaxEngineOptions {
  /** Bind the keys natively on the element's root; false when the caller passes `onKeyDown`. */
  nativeKeys: boolean;
}

/** What the key handler reads: a native event or React's synthetic one. */
export type ParallaxKeyEvent = Pick<KeyboardEvent, 'key' | 'preventDefault'>;

export interface ParallaxEngineReturnValue<
  T extends HTMLElement,
> extends UseParallaxReturnValue<T> {
  /** The key handler, for a caller that binds it as a React `onKeyDown` prop. */
  onKeyDown: (event: ParallaxKeyEvent) => void;
}

/**
 * A headless parallax tilt for any element: pointer, touch, arrow keys, gyroscope, window
 * tracking and spring, bound through the returned `ref`.
 */
export function useParallax<T extends HTMLElement = HTMLElement>(
  options: UseParallaxOptions = {}
): UseParallaxReturnValue<T> {
  const { onKeyDown: _onKeyDown, ...result } = useParallaxEngine<T>(options, { nativeKeys: true });
  return result;
}

/** The hook's engine. `Parallax` binds the keys as a React prop, so it handles them as 4.0 did. */
export function useParallaxEngine<T extends HTMLElement = HTMLElement>(
  options: UseParallaxOptions,
  { nativeKeys }: ParallaxEngineOptions
): ParallaxEngineReturnValue<T> {
  const {
    threshold = 40,
    maxRotation,
    invertRotation = false,
    resetOnLeave = true,
    disabled = false,
    touchEnabled = true,
    gyroscopeEnabled = false,
    gyroscopeSensitivity = 1,
    keyboardEnabled = false,
    keyboardStep = 5,
    springEffect = false,
    springStiffness = 150,
    springDamping = 12,
    trackWindow = false,
    reducedMotionFeedback = false,
    onRotationChange,
    onHoverChange,
  } = options;

  const reducedMotion = useReducedMotion();
  // Reduced motion with feedback: inputs activate the element, nothing moves.
  const still = reducedMotion && reducedMotionFeedback;
  const isDisabled = disabled || (reducedMotion && !reducedMotionFeedback);

  const [node, setNode] = useState<T | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isPointerOver, setIsPointerOver] = useState(false);
  const [rotation, setRotation] = useState<Point>({ x: 0, y: 0 });
  const [pointer, setPointer] = useState<Point>(REST_POINTER);
  // Keeps the previous object when the position did not change, so React can skip the render
  const updatePointer = useCallback(
    (next: Point) => setPointer((prev) => (prev.x === next.x && prev.y === next.y ? prev : next)),
    []
  );
  const [source, setSource] = useState<ParallaxInputSource | null>(null);
  const sourceRef = useRef<ParallaxInputSource | null>(null);
  // Called on every pointer move: set the state only when the input changes
  const markSource = useCallback((next: ParallaxInputSource) => {
    if (sourceRef.current !== next) {
      sourceRef.current = next;
      setSource(next);
    }
  }, []);

  const rafRef = useRef(0);
  const isActiveRef = useRef(false);
  const rotationRef = useRef<Point>({ x: 0, y: 0 });

  // Spring state, read by the running loop through refs so it never sees stale values
  const springRafRef = useRef(0);
  const targetRotationRef = useRef<Point>({ x: 0, y: 0 });
  const springVelocityRef = useRef<Point>({ x: 0, y: 0 });
  const springPositionRef = useRef<Point>({ x: 0, y: 0 });
  const lastFrameTimeRef = useRef(0);
  const springStiffnessRef = useRef(springStiffness);
  const springDampingRef = useRef(springDamping);

  // Gyroscope state
  // The baseline of each angle is its first real reading
  const gyroBaselineRef = useRef<{ beta: number | null; gamma: number | null } | null>(null);
  const gyroLastRef = useRef<{ beta: number; gamma: number } | null>(null);
  const gyroPermissionRef = useRef<OrientationPermission>('pending');
  const gyroActiveRef = useRef(false);

  const onRotationChangeRef = useRef(onRotationChange);
  const onHoverChangeRef = useRef(onHoverChange);
  // The loop and the native listeners read the values of the last committed render
  useIsomorphicEffect(() => {
    springStiffnessRef.current = springStiffness;
    springDampingRef.current = springDamping;
    onRotationChangeRef.current = onRotationChange;
    onHoverChangeRef.current = onHoverChange;
  });

  const updateRotation = useCallback((next: Point) => {
    rotationRef.current = next;
    setRotation(next);
  }, []);

  // Each move may retarget the element's transitions, and those of the layers, the light and the
  // consumer's own styles. Not on activation, whose transitions may still change duration
  // (enterTransitionDuration), nor on the return to rest, which starts once.
  useIsomorphicEffect(() => {
    if (node && (isActive || rotation.x !== 0 || rotation.y !== 0)) {
      startPendingTransitions(node);
    }
  }, [rotation.x, rotation.y, pointer]);

  const setActive = useCallback((value: boolean) => {
    isActiveRef.current = value;
    setIsActive(value);
  }, []);

  const clampRotation = useCallback(
    (value: number) =>
      maxRotation === undefined ? value : clamp(value, -maxRotation, maxRotation),
    [maxRotation]
  );

  const springStep = useCallback(
    (timestamp: number) => {
      if (!lastFrameTimeRef.current) {
        lastFrameTimeRef.current = timestamp;
        springRafRef.current = requestAnimationFrame(springStep);
        return;
      }

      const dt = Math.min((timestamp - lastFrameTimeRef.current) / 1000, 0.064); // cap at ~15fps min
      lastFrameTimeRef.current = timestamp;

      const pos = springPositionRef.current;
      const vel = springVelocityRef.current;
      const target = targetRotationRef.current;
      const stiffness = springStiffnessRef.current;
      const damping = springDampingRef.current;

      // Damped harmonic oscillator
      vel.x += (-stiffness * (pos.x - target.x) - damping * vel.x) * dt;
      vel.y += (-stiffness * (pos.y - target.y) - damping * vel.y) * dt;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      const settled =
        Math.abs(pos.x - target.x) < 0.01 &&
        Math.abs(pos.y - target.y) < 0.01 &&
        Math.abs(vel.x) < 0.01 &&
        Math.abs(vel.y) < 0.01;

      if (settled) {
        pos.x = target.x;
        pos.y = target.y;
        vel.x = 0;
        vel.y = 0;
        springRafRef.current = 0;
      } else {
        springRafRef.current = requestAnimationFrame(springStep);
      }

      updateRotation({ x: pos.x, y: pos.y });
      onRotationChangeRef.current?.({
        rotateX: pos.x,
        rotateY: pos.y,
        isHovering: isActiveRef.current,
      });
    },
    [updateRotation]
  );

  const startSpringLoop = useCallback(() => {
    if (springRafRef.current) {
      return;
    }
    lastFrameTimeRef.current = 0;
    springRafRef.current = requestAnimationFrame(springStep);
  }, [springStep]);

  /** Moves to a rotation: through the spring, or at once with a callback. */
  const driveTo = useCallback(
    (rotateX: number, rotateY: number) => {
      if (springEffect) {
        targetRotationRef.current = { x: rotateX, y: rotateY };
        startSpringLoop();
      } else {
        updateRotation({ x: rotateX, y: rotateY });
        onRotationChangeRef.current?.({ rotateX, rotateY, isHovering: true });
      }
    },
    [springEffect, startSpringLoop, updateRotation]
  );

  const activate = useCallback(
    (from: ParallaxInputSource) => {
      if (isDisabled) {
        return false;
      }
      markSource(from);
      if (!isActiveRef.current) {
        setActive(true);
      }
      return true;
    },
    [isDisabled, setActive, markSource]
  );

  // Reports the pose at rest: the centre with resetOnLeave, otherwise where the card stopped
  const reportRest = useCallback(() => {
    const current = rotationRef.current;
    onRotationChangeRef.current?.({
      rotateX: resetOnLeave ? 0 : current.x,
      rotateY: resetOnLeave ? 0 : current.y,
      isHovering: false,
    });
  }, [resetOnLeave]);

  const deactivate = useCallback(() => {
    // Cancel a pending frame first, so it cannot tilt the card after the leave
    cancelFrame(rafRef);

    const wasActive = isActiveRef.current;
    setActive(false);
    setPointer(REST_POINTER);

    if (springEffect && resetOnLeave) {
      targetRotationRef.current = { x: 0, y: 0 };
      startSpringLoop();
    } else if (resetOnLeave) {
      updateRotation({ x: 0, y: 0 });
    }

    // With spring + resetOnLeave the loop reports the return; otherwise report it now.
    if (wasActive && !(springEffect && resetOnLeave)) {
      reportRest();
    }
  }, [resetOnLeave, springEffect, startSpringLoop, updateRotation, setActive, reportRest]);

  /**
   * Maps a pointer position to a rotation on the next frame. `mode` 'element' measures against the
   * element (unclamped, as a finger may drag past it), 'window' clamps to the edge angle, 'viewport'
   * measures against half the viewport.
   */
  const scheduleUpdate = useCallback(
    (clientX: number, clientY: number, mode: 'element' | 'window' | 'viewport') => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (still || !node) {
          return;
        }

        // One layout read per frame, however many pointer events arrived since the last one
        const rect = node.getBoundingClientRect();
        // A hidden element (display: none) has no box to measure against
        if (!rect.width || !rect.height) {
          return;
        }
        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;
        const sign = invertRotation ? -1 : 1;

        // 'window' and 'viewport' keep the ratio within ±0.5, so the rotation stays within the edge
        let ratioX: number;
        let ratioY: number;
        if (mode === 'viewport') {
          ratioX = clamp((mouseX - rect.width / 2) / (window.innerWidth / 2), -1, 1) / 2;
          ratioY = clamp((mouseY - rect.height / 2) / (window.innerHeight / 2), -1, 1) / 2;
        } else {
          ratioX = (mouseX - rect.width / 2) / rect.width;
          ratioY = (mouseY - rect.height / 2) / rect.height;
          if (mode === 'window') {
            ratioX = clamp(ratioX, -0.5, 0.5);
            ratioY = clamp(ratioY, -0.5, 0.5);
          }
        }

        driveTo(
          clampRotation(sign * -ratioY * threshold),
          clampRotation(sign * ratioX * threshold)
        );

        const px = (mouseX / rect.width) * 100;
        const py = (mouseY / rect.height) * 100;
        updatePointer(
          mode === 'element' ? { x: px, y: py } : { x: clamp(px, 0, 100), y: clamp(py, 0, 100) }
        );
      });
    },
    [node, still, invertRotation, threshold, clampRotation, driveTo, updatePointer]
  );

  /** Moves to the pose of the last sensor reading, measured from the baseline. */
  const followGyroscope = useCallback(() => {
    const last = gyroLastRef.current;
    const baseline = gyroBaselineRef.current;
    if (!last || !baseline) {
      return;
    }
    const sign = invertRotation ? -1 : 1;
    const rotateX = clampRotation(
      sign * (baseline.beta === null ? 0 : last.beta - baseline.beta) * gyroscopeSensitivity
    );
    const rotateY = clampRotation(
      sign * (baseline.gamma === null ? 0 : last.gamma - baseline.gamma) * gyroscopeSensitivity
    );
    driveTo(rotateX, rotateY);
    updatePointer(pointerFromRotation(rotateX, rotateY));
  }, [invertRotation, clampRotation, gyroscopeSensitivity, driveTo, updatePointer]);

  /** An input left the element: back to rest, or back to the gyroscope while it drives. */
  const leave = useCallback(() => {
    if (!gyroActiveRef.current) {
      deactivate();
      return;
    }
    cancelFrame(rafRef);
    markSource('gyroscope');
    followGyroscope();
  }, [deactivate, markSource, followGyroscope]);

  const handleDeviceOrientation = useCallback(
    (e: DeviceOrientationEvent) => {
      if (isDisabled || still || !gyroscopeEnabled) {
        return;
      }

      // An implementation with no orientation data sends null angles: ignore them, and ignore 0/0
      // until the first real reading, so neither pins the baseline nor activates the card.
      const last = gyroLastRef.current;
      if (e.beta === null && e.gamma === null) {
        return;
      }
      if (!gyroBaselineRef.current && !e.beta && !e.gamma) {
        return;
      }

      // Each angle takes its baseline from its first reading; a missing angle keeps its last value
      if (!gyroBaselineRef.current) {
        gyroBaselineRef.current = { beta: null, gamma: null };
      }
      const baseline = gyroBaselineRef.current;
      baseline.beta ??= e.beta;
      baseline.gamma ??= e.gamma;
      const beta = e.beta ?? last?.beta ?? 0; // front-back tilt (-180 to 180)
      const gamma = e.gamma ?? last?.gamma ?? 0; // left-right tilt (-90 to 90)
      gyroLastRef.current = { beta, gamma };

      if (!gyroActiveRef.current) {
        gyroActiveRef.current = true;
        markSource('gyroscope');
        setActive(true);
      }

      followGyroscope();
    },
    [isDisabled, still, gyroscopeEnabled, followGyroscope, setActive, markSource]
  );

  const hasDeviceOrientation = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  const gyroAllowed = hasDeviceOrientation && gyroscopeEnabled && !isDisabled && !still;

  const [gyroGranted, setGyroGranted] = useState(false);
  const requestGyroscopePermission = useCallback(async () => {
    if (
      !gyroAllowed ||
      gyroPermissionRef.current === 'granted' ||
      gyroPermissionRef.current === 'requesting'
    ) {
      return;
    }

    gyroPermissionRef.current = 'requesting';
    const typed = DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;

    if (typeof typed.requestPermission === 'function') {
      try {
        gyroPermissionRef.current = await typed.requestPermission();
      } catch {
        gyroPermissionRef.current = 'denied';
      }
    } else {
      gyroPermissionRef.current = 'granted';
    }

    // The effect attaches the listener, so a grant that resolves after an unmount or a
    // disable attaches nothing
    if (gyroPermissionRef.current === 'granted') {
      gyroBaselineRef.current = null;
      gyroLastRef.current = null;
      setGyroGranted(true);
    }
  }, [gyroAllowed]);

  useEffect(() => {
    if (!gyroAllowed) {
      if (hasDeviceOrientation) {
        window.removeEventListener('deviceorientation', handleDeviceOrientation);
      }
      if (gyroActiveRef.current) {
        gyroActiveRef.current = false;
        gyroBaselineRef.current = null;
        gyroLastRef.current = null;
        deactivate();
      }
      return;
    }

    // Without a permission API, listen at once; on iOS, re-attach once permission was granted
    const typed = DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;
    if (typeof typed.requestPermission !== 'function') {
      gyroPermissionRef.current = 'granted';
      window.addEventListener('deviceorientation', handleDeviceOrientation);
    } else if (gyroPermissionRef.current === 'granted') {
      window.addEventListener('deviceorientation', handleDeviceOrientation);
    }

    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [gyroAllowed, gyroGranted, hasDeviceOrientation, handleDeviceOrientation, deactivate]);

  const handleKeyDown = useCallback(
    (e: ParallaxKeyEvent) => {
      if (!keyboardEnabled || isDisabled) {
        return;
      }

      const sign = invertRotation ? -1 : 1;
      const current = rotationRef.current;
      let newX = current.x;
      let newY = current.y;

      switch (e.key) {
        case 'ArrowUp':
          newX = clampRotation(current.x + sign * keyboardStep);
          break;
        case 'ArrowDown':
          newX = clampRotation(current.x - sign * keyboardStep);
          break;
        case 'ArrowLeft':
          newY = clampRotation(current.y - sign * keyboardStep);
          break;
        case 'ArrowRight':
          newY = clampRotation(current.y + sign * keyboardStep);
          break;
        case 'Escape':
          newX = 0;
          newY = 0;
          break;
        default:
          return;
      }
      e.preventDefault();
      // The keys take over: a pointer frame still queued must not restore the pointer's tilt
      cancelFrame(rafRef);

      activate('keyboard');
      if (still) {
        return;
      }
      driveTo(newX, newY);
      // Light and glare follow the keys, where the pointer would be for this pose
      updatePointer(pointerFromRotation(sign * newX, sign * newY));
    },
    [
      keyboardEnabled,
      isDisabled,
      still,
      invertRotation,
      keyboardStep,
      clampRotation,
      activate,
      driveTo,
      updatePointer,
    ]
  );

  // Window tracking: a passive listener on window feeds the same frame path
  const tracking = trackWindow !== false && !isDisabled && !still;

  // The handlers of the last committed render, read by the native listeners bound once per element
  const handlersRef = useRef({
    mouseenter: (_e: MouseEvent) => {},
    mouseleave: (_e: MouseEvent) => {},
    mousemove: (_e: MouseEvent) => {},
    touchstart: (_e: TouchEvent) => {},
    touchmove: (_e: TouchEvent) => {},
    touchend: (_e: TouchEvent) => {},
    keydown: (_e: KeyboardEvent) => {},
    focusin: (_e: FocusEvent) => {},
    focusout: (_e: FocusEvent) => {},
    click: (_e: MouseEvent) => {},
  });

  const handlers: typeof handlersRef.current = {
    mouseenter: () => {
      setIsPointerOver(true);
      if (!tracking) {
        activate('pointer');
      }
    },
    mouseleave: () => {
      setIsPointerOver(false);
      if (!tracking) {
        leave();
      }
    },
    mousemove: (e) => {
      // While tracking the window, its listener drives the card: one frame per move
      if (tracking || !isActiveRef.current || !node) {
        return;
      }
      markSource('pointer');
      scheduleUpdate(e.clientX, e.clientY, 'element');
    },
    touchstart: () => {
      if (touchEnabled && !gyroActiveRef.current) {
        activate('touch');
      }
    },
    touchmove: (e) => {
      if (!isActiveRef.current || !touchEnabled || gyroActiveRef.current || !node) {
        return;
      }
      const touch = e.touches[0];
      if (touch) {
        scheduleUpdate(touch.clientX, touch.clientY, 'element');
      }
    },
    touchend: () => {
      if (touchEnabled && !gyroActiveRef.current) {
        deactivate();
      }
    },
    keydown: handleKeyDown,
    focusin: () => {
      if (keyboardEnabled) {
        activate('keyboard');
      }
    },
    focusout: (e) => {
      // Focus moving between the card's own elements stays inside: no exit and new entry
      const next = e.relatedTarget;
      if (keyboardEnabled && !(next instanceof Node && node?.contains(next))) {
        leave();
      }
    },
    click: () => {
      if (gyroscopeEnabled && gyroPermissionRef.current === 'pending') {
        requestGyroscopePermission();
      }
    },
  };
  useIsomorphicEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    if (!node) {
      return;
    }
    const listeners: [string, (e: any) => void, AddEventListenerOptions?][] = [
      ['mouseenter', (e) => handlersRef.current.mouseenter(e)],
      ['mouseleave', (e) => handlersRef.current.mouseleave(e)],
      ['mousemove', (e) => handlersRef.current.mousemove(e), { passive: true }],
      ['touchstart', (e) => handlersRef.current.touchstart(e), { passive: true }],
      ['touchmove', (e) => handlersRef.current.touchmove(e), { passive: true }],
      ['touchend', (e) => handlersRef.current.touchend(e)],
      ['touchcancel', (e) => handlersRef.current.touchend(e)],
      // focusin and focusout bubble from focusable children, as React's onFocus and onBlur do
      ['focusin', (e) => handlersRef.current.focusin(e)],
      ['focusout', (e) => handlersRef.current.focusout(e)],
      ['click', (e) => handlersRef.current.click(e)],
    ];
    listeners.forEach(([type, fn, opts]) => node.addEventListener(type, fn, opts));
    return () => {
      listeners.forEach(([type, fn]) => node.removeEventListener(type, fn));
      // A frame queued for this element must not measure it once the ref moved on
      cancelFrame(rafRef);
    };
  }, [node]);

  // Keys are read on the element's root (the document, or its shadow root), after React has
  // dispatched them: a key a child stopped is skipped, also where React listens on that same root
  // (cancelBubble), as with an onKeyDown prop
  useEffect(() => {
    if (!node || !keyboardEnabled || !nativeKeys) {
      return;
    }
    const root = node.getRootNode();
    const onKeyDown = (e: Event) => {
      if (!e.cancelBubble && e.composedPath().includes(node)) {
        handlersRef.current.keydown(e as KeyboardEvent);
      }
    };
    root.addEventListener('keydown', onKeyDown);
    return () => root.removeEventListener('keydown', onKeyDown);
  }, [node, keyboardEnabled, nativeKeys]);

  // Focus that landed inside before the listeners were bound (a child's autoFocus) or before
  // keyboardEnabled turned on activates the element, as React's onFocus did
  useEffect(() => {
    const focused = (node?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement;
    if (node && keyboardEnabled && focused && node.contains(focused)) {
      handlersRef.current.focusin(new FocusEvent('focusin'));
    }
  }, [node, keyboardEnabled]);
  useEffect(() => {
    if (!tracking || !node) {
      return;
    }
    const mode = trackWindow === 'viewport' ? 'viewport' : 'window';
    const onMove = (e: MouseEvent) => {
      if (!isActiveRef.current && !activate('pointer')) {
        return;
      }
      markSource('pointer');
      scheduleUpdate(e.clientX, e.clientY, mode);
    };
    const onOut = (e: MouseEvent) => {
      // relatedTarget is null when the pointer leaves the window
      if (!e.relatedTarget && isActiveRef.current) {
        leave();
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseout', onOut);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseout', onOut);
    };
  }, [tracking, trackWindow, node, activate, leave, scheduleUpdate]);

  // Tracking turned off while active: return to rest
  const wasTrackingRef = useRef(tracking);
  useEffect(() => {
    if (wasTrackingRef.current && !tracking && isActiveRef.current && !isPointerOver) {
      leave();
    }
    wasTrackingRef.current = tracking;
  }, [tracking, isPointerOver, leave]);

  // Deactivate when disabled turns on mid-hover
  useEffect(() => {
    if (isDisabled && isActiveRef.current) {
      deactivate();
    }
  }, [isDisabled, deactivate]);

  // Reduced motion turning on while the card is turned, or on its way back: at rest at once
  const flat = still || (reducedMotion && resetOnLeave);
  const wasFlatRef = useRef(flat);
  useEffect(() => {
    if (flat && !wasFlatRef.current) {
      const springing = springRafRef.current !== 0;
      cancelFrame(rafRef);
      cancelFrame(springRafRef);
      targetRotationRef.current = { x: 0, y: 0 };
      springPositionRef.current = { x: 0, y: 0 };
      springVelocityRef.current = { x: 0, y: 0 };
      const moved = rotationRef.current.x !== 0 || rotationRef.current.y !== 0;
      updateRotation({ x: 0, y: 0 });
      setPointer(REST_POINTER);
      if (moved || springing) {
        onRotationChangeRef.current?.({ rotateX: 0, rotateY: 0, isHovering: isActiveRef.current });
      }
    }
    wasFlatRef.current = flat;
  }, [flat, updateRotation]);

  // Keep the spring in step when it is toggled
  useEffect(() => {
    if (springEffect) {
      springPositionRef.current = { ...rotationRef.current };
      springVelocityRef.current = { x: 0, y: 0 };
    } else if (springRafRef.current) {
      cancelAnimationFrame(springRafRef.current);
      springRafRef.current = 0;
      springVelocityRef.current = { x: 0, y: 0 };
      // The return to rest it was driving ends here
      if (!isActiveRef.current && resetOnLeave) {
        updateRotation({ x: 0, y: 0 });
        reportRest();
      }
      springPositionRef.current = { ...rotationRef.current };
    }
  }, [springEffect]);

  // Drop residual momentum when the spring's parameters change
  useEffect(() => {
    springVelocityRef.current = { x: 0, y: 0 };
  }, [springStiffness, springDamping]);

  // onHoverChange on every change of the active state, never on mount (StrictMode-safe)
  const reportedActiveRef = useRef(isActive);
  useEffect(() => {
    if (reportedActiveRef.current !== isActive) {
      reportedActiveRef.current = isActive;
      onHoverChangeRef.current?.(isActive);
    }
  }, [isActive]);

  useEffect(
    () => () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (springRafRef.current) {
        cancelAnimationFrame(springRafRef.current);
      }
    },
    []
  );

  return {
    ref: setNode as (node: T | null) => void,
    rotateX: rotation.x,
    rotateY: rotation.y,
    isActive,
    isPointerOver,
    source,
    pointerX: pointer.x,
    pointerY: pointer.y,
    reducedMotion,
    onKeyDown: handleKeyDown,
  };
}
