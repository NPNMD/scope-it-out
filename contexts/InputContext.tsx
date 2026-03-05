import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  ReactNode,
} from 'react';
import { Platform, PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  InputState,
  createInputState,
  applyPanDelta,
  resetPanDelta,
  setBreathHold,
  setFiring,
  toggleZoom,
  toggleScope,
  KEY_BINDINGS,
  PAN_KEY_BINDINGS,
  PAN_SPEED,
  PanDirection,
} from '@/engine/inputManager';

interface InputContextValue {
  inputState: InputState;
  panResponder: ReturnType<typeof PanResponder.create>;
  onBreathHoldStart: () => void;
  onBreathHoldEnd: () => void;
  onFire: () => void;
  onFireEnd: () => void;
  onZoomToggle: () => void;
  onScopeToggle: () => void;
  consumePanDelta: () => { dx: number; dy: number };
  consumeFire: () => boolean;
  setSensitivity: (value: number) => void;
}

const InputContext = createContext<InputContextValue | null>(null);

const SENSITIVITY_STORAGE_KEY = '@scope_it_out_sensitivity';

export function InputProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<InputState>(createInputState());
  const [inputState, setInputState] = useState<InputState>(createInputState());
  const lastGestureDelta = useRef({ x: 0, y: 0 });
  const accumulatedPan = useRef({ x: 0, y: 0 });
  const heldDirections = useRef<Set<PanDirection>>(new Set());

  const updateState = useCallback((updater: (s: InputState) => InputState) => {
    stateRef.current = updater(stateRef.current);
    setInputState(stateRef.current);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(SENSITIVITY_STORAGE_KEY).then(val => {
      if (val !== null) {
        const parsed = parseFloat(val);
        if (!isNaN(parsed)) {
          stateRef.current = { ...stateRef.current, sensitivity: parsed };
          setInputState(stateRef.current);
        }
      }
    }).catch(() => {});
  }, []);

  const setSensitivity = useCallback((value: number) => {
    const clamped = Math.max(0.5, Math.min(2.0, value));
    stateRef.current = { ...stateRef.current, sensitivity: clamped };
    setInputState(stateRef.current);
    AsyncStorage.setItem(SENSITIVITY_STORAGE_KEY, clamped.toString()).catch(() => {});
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_e, gesture) =>
          Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,
        onPanResponderGrant: () => {
          lastGestureDelta.current = { x: 0, y: 0 };
        },
        onPanResponderMove: (_e: GestureResponderEvent, gesture: PanResponderGestureState) => {
          const incX = gesture.dx - lastGestureDelta.current.x;
          const incY = gesture.dy - lastGestureDelta.current.y;
          lastGestureDelta.current = { x: gesture.dx, y: gesture.dy };
          accumulatedPan.current.x += incX;
          accumulatedPan.current.y += incY;
        },
        onPanResponderRelease: () => {
          lastGestureDelta.current = { x: 0, y: 0 };
        },
        onPanResponderTerminate: () => {
          lastGestureDelta.current = { x: 0, y: 0 };
        },
      }),
    []
  );

  const onBreathHoldStart = useCallback(() => {
    updateState((s) => setBreathHold(s, true));
  }, [updateState]);

  const onBreathHoldEnd = useCallback(() => {
    updateState((s) => setBreathHold(s, false));
  }, [updateState]);

  const onFire = useCallback(() => {
    updateState((s) => setFiring(s, true));
  }, [updateState]);

  const onFireEnd = useCallback(() => {
    updateState((s) => setFiring(s, false));
  }, [updateState]);

  const onZoomToggle = useCallback(() => {
    updateState((s) => toggleZoom(s));
  }, [updateState]);

  const onScopeToggle = useCallback(() => {
    updateState((s) => toggleScope(s));
  }, [updateState]);

  const consumePanDelta = useCallback(() => {
    const dirs = heldDirections.current;
    if (dirs.size > 0) {
      if (dirs.has('up')) accumulatedPan.current.y -= PAN_SPEED;
      if (dirs.has('down')) accumulatedPan.current.y += PAN_SPEED;
      if (dirs.has('left')) accumulatedPan.current.x -= PAN_SPEED;
      if (dirs.has('right')) accumulatedPan.current.x += PAN_SPEED;
    }
    const dx = accumulatedPan.current.x * stateRef.current.sensitivity;
    const dy = accumulatedPan.current.y * stateRef.current.sensitivity;
    accumulatedPan.current = { x: 0, y: 0 };
    return { dx, dy };
  }, []);

  const consumeFire = useCallback(() => {
    if (stateRef.current.isFiring) {
      stateRef.current = setFiring(stateRef.current, false);
      setInputState(stateRef.current);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const panDir = PAN_KEY_BINDINGS[e.key];
      if (panDir) {
        e.preventDefault();
        heldDirections.current.add(panDir);
        return;
      }
      const action = KEY_BINDINGS[e.key];
      if (action === 'breathHold') {
        if (!e.repeat) {
          updateState((s) => setBreathHold(s, true));
        }
      } else if (action === 'scopeToggle') {
        if (!e.repeat) {
          updateState((s) => toggleScope(s));
        }
      } else if (action === 'zoomToggle') {
        if (!e.repeat) {
          updateState((s) => toggleZoom(s));
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const panDir = PAN_KEY_BINDINGS[e.key];
      if (panDir) {
        heldDirections.current.delete(panDir);
        return;
      }
      const action = KEY_BINDINGS[e.key];
      if (action === 'breathHold') {
        updateState((s) => setBreathHold(s, false));
      }
    };

    const handleBlur = () => {
      heldDirections.current.clear();
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        updateState((s) => setFiring(s, true));
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        updateState((s) => setFiring(s, false));
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      accumulatedPan.current.x += e.movementX;
      accumulatedPan.current.y += e.movementY;
    };

    let lastTouchX = 0;
    let lastTouchY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        const dx = e.touches[0].clientX - lastTouchX;
        const dy = e.touches[0].clientY - lastTouchY;
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
        accumulatedPan.current.x += dx;
        accumulatedPan.current.y += dy;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [updateState]);

  const value = useMemo<InputContextValue>(
    () => ({
      inputState,
      panResponder,
      onBreathHoldStart,
      onBreathHoldEnd,
      onFire,
      onFireEnd,
      onZoomToggle,
      onScopeToggle,
      consumePanDelta,
      consumeFire,
      setSensitivity,
    }),
    [
      inputState,
      panResponder,
      onBreathHoldStart,
      onBreathHoldEnd,
      onFire,
      onFireEnd,
      onZoomToggle,
      onScopeToggle,
      consumePanDelta,
      consumeFire,
      setSensitivity,
    ]
  );

  return (
    <InputContext.Provider value={value}>{children}</InputContext.Provider>
  );
}

export function useInput(): InputContextValue {
  const context = useContext(InputContext);
  if (!context) {
    throw new Error('useInput must be used within an InputProvider');
  }
  return context;
}
