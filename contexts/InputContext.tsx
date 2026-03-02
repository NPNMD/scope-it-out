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
import {
  InputState,
  createInputState,
  applyPanDelta,
  resetPanDelta,
  setBreathHold,
  setFiring,
  toggleZoom,
  KEY_BINDINGS,
} from '@/engine/inputManager';

interface InputContextValue {
  inputState: InputState;
  panResponder: ReturnType<typeof PanResponder.create>;
  onBreathHoldStart: () => void;
  onBreathHoldEnd: () => void;
  onFire: () => void;
  onFireEnd: () => void;
  onZoomToggle: () => void;
  consumePanDelta: () => { dx: number; dy: number };
  consumeFire: () => boolean;
}

const InputContext = createContext<InputContextValue | null>(null);

export function InputProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<InputState>(createInputState());
  const [inputState, setInputState] = useState<InputState>(createInputState());
  const lastGestureDelta = useRef({ x: 0, y: 0 });
  const accumulatedPan = useRef({ x: 0, y: 0 });

  const updateState = useCallback((updater: (s: InputState) => InputState) => {
    stateRef.current = updater(stateRef.current);
    setInputState(stateRef.current);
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

  const consumePanDelta = useCallback(() => {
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
      const action = KEY_BINDINGS[e.key];
      if (action === 'breathHold') {
        if (!e.repeat) {
          updateState((s) => setBreathHold(s, true));
        }
      } else if (action === 'zoomToggle') {
        if (!e.repeat) {
          updateState((s) => toggleZoom(s));
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const action = KEY_BINDINGS[e.key];
      if (action === 'breathHold') {
        updateState((s) => setBreathHold(s, false));
      }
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

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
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
      consumePanDelta,
      consumeFire,
    }),
    [
      inputState,
      panResponder,
      onBreathHoldStart,
      onBreathHoldEnd,
      onFire,
      onFireEnd,
      onZoomToggle,
      consumePanDelta,
      consumeFire,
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
