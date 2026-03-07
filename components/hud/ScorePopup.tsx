import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { GameColors } from '@/constants/colors';

const { width: SCREEN_W } = Dimensions.get('window');

interface ScorePopupProps {
  baseCash: number;
  multiplier: number;
  visible: boolean;
  onComplete?: () => void;
}

const MULT_COLOR = '#FF4444';
const MULT_GLOW = '#FFD700';
const TOTAL_COLOR = GameColors.cashGreen;
const BASE_COLOR = '#FFFFFF';
const LABEL_COLOR = GameColors.textMuted;

const PHASE_BASE_DELAY = 200;
const PHASE_BASE_DURATION = 700;
const PHASE_MULT_DELAY = PHASE_BASE_DELAY + PHASE_BASE_DURATION + 350;
const PHASE_MULT_DURATION = 450;
const PHASE_TOTAL_DELAY = PHASE_MULT_DELAY + PHASE_MULT_DURATION + 200;
const PHASE_TOTAL_DURATION = 500;
const PHASE_FLYOUT_DELAY = PHASE_TOTAL_DELAY + PHASE_TOTAL_DURATION + 500;
const PHASE_FLYOUT_DURATION = 450;
const TOTAL_ANIMATION_MS = PHASE_FLYOUT_DELAY + PHASE_FLYOUT_DURATION + 100;

function useCountUp(target: number, startDelay: number, duration: number, active: boolean, isDecimal: boolean = false) {
  const [display, setDisplay] = useState(isDecimal ? '0.0' : '0');
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      setDisplay(isDecimal ? '0.0' : '0');
      return;
    }

    timerRef.current = setTimeout(() => {
      const startTime = performance.now();
      const tick = () => {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = eased * target;

        if (isDecimal) {
          setDisplay(val.toFixed(1));
        } else {
          setDisplay(Math.round(val).toLocaleString());
        }

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    }, startDelay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, target, startDelay, duration, isDecimal]);

  return display;
}

export default function ScorePopup({ baseCash, multiplier, visible, onComplete }: ScorePopupProps) {
  const total = Math.round(baseCash * multiplier);

  const containerOpacity = useSharedValue(0);
  const containerScale = useSharedValue(0.8);

  const baseLabelOpacity = useSharedValue(0);
  const baseValueOpacity = useSharedValue(0);
  const baseValueScale = useSharedValue(0.85);

  const multOpacity = useSharedValue(0);
  const multScale = useSharedValue(0.3);

  const totalOpacity = useSharedValue(0);
  const totalScale = useSharedValue(0.5);

  const flyoutY = useSharedValue(0);
  const flyoutOpacity = useSharedValue(1);

  const flashOpacity = useSharedValue(0);

  const baseDisplay = useCountUp(baseCash, PHASE_BASE_DELAY, PHASE_BASE_DURATION, visible);
  const multDisplay = useCountUp(multiplier, PHASE_MULT_DELAY, PHASE_MULT_DURATION, visible, true);
  const totalDisplay = useCountUp(total, PHASE_TOTAL_DELAY, PHASE_TOTAL_DURATION, visible);

  const handleComplete = useCallback(() => {
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (!visible) {
      containerOpacity.value = 0;
      containerScale.value = 0.8;
      baseLabelOpacity.value = 0;
      baseValueOpacity.value = 0;
      baseValueScale.value = 0.85;
      multOpacity.value = 0;
      multScale.value = 0.3;
      totalOpacity.value = 0;
      totalScale.value = 0.5;
      flyoutY.value = 0;
      flyoutOpacity.value = 1;
      flashOpacity.value = 0;
      return;
    }

    containerOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
    containerScale.value = withSpring(1, { damping: 12, stiffness: 200 });

    baseLabelOpacity.value = withDelay(PHASE_BASE_DELAY - 100, withTiming(1, { duration: 200 }));
    baseValueOpacity.value = withDelay(PHASE_BASE_DELAY, withTiming(1, { duration: 200 }));
    baseValueScale.value = withDelay(
      PHASE_BASE_DELAY,
      withSpring(1, { damping: 10, stiffness: 180 })
    );

    multOpacity.value = withDelay(PHASE_MULT_DELAY, withTiming(1, { duration: 150 }));
    multScale.value = withDelay(
      PHASE_MULT_DELAY,
      withSequence(
        withSpring(1.4, { damping: 6, stiffness: 300 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      )
    );

    flashOpacity.value = withDelay(
      PHASE_MULT_DELAY,
      withSequence(
        withTiming(0.5, { duration: 80 }),
        withTiming(0, { duration: 350 })
      )
    );

    totalOpacity.value = withDelay(PHASE_TOTAL_DELAY, withTiming(1, { duration: 200 }));
    totalScale.value = withDelay(
      PHASE_TOTAL_DELAY,
      withSequence(
        withSpring(1.3, { damping: 5, stiffness: 250 }),
        withSpring(1, { damping: 8, stiffness: 200 })
      )
    );

    flyoutY.value = withDelay(
      PHASE_FLYOUT_DELAY,
      withTiming(-120, { duration: PHASE_FLYOUT_DURATION, easing: Easing.in(Easing.cubic) })
    );
    flyoutOpacity.value = withDelay(
      PHASE_FLYOUT_DELAY,
      withTiming(0, { duration: PHASE_FLYOUT_DURATION, easing: Easing.in(Easing.quad) })
    );

    const timer = setTimeout(handleComplete, TOTAL_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value * flyoutOpacity.value,
    transform: [
      { scale: containerScale.value },
      { translateY: flyoutY.value },
    ],
  }));

  const baseLabelAnimStyle = useAnimatedStyle(() => ({
    opacity: baseLabelOpacity.value,
  }));

  const baseValueAnimStyle = useAnimatedStyle(() => ({
    opacity: baseValueOpacity.value,
    transform: [{ scale: baseValueScale.value }],
  }));

  const multAnimStyle = useAnimatedStyle(() => ({
    opacity: multOpacity.value,
    transform: [{ scale: multScale.value }],
  }));

  const totalAnimStyle = useAnimatedStyle(() => ({
    opacity: totalOpacity.value,
    transform: [{ scale: totalScale.value }],
  }));

  const flashAnimStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  if (!visible) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View style={[styles.flashOverlay, flashAnimStyle]} />

      <Animated.View style={[styles.container, containerAnimStyle]}>
        <Animated.View style={baseLabelAnimStyle}>
          <Text style={styles.sectionLabel}>BASE</Text>
        </Animated.View>

        <Animated.View style={[styles.baseValueContainer, baseValueAnimStyle]}>
          <Text style={styles.dollarSign}>$</Text>
          <Text style={styles.baseValue}>{baseDisplay}</Text>
        </Animated.View>

        <Animated.View style={[styles.multContainer, multAnimStyle]}>
          <View style={styles.multRow}>
            <Text style={styles.multSymbol}>x</Text>
            <Text style={styles.multValue}>{multDisplay}</Text>
          </View>
          <View style={styles.multGlowLine} />
        </Animated.View>

        <Animated.View style={[styles.totalContainer, totalAnimStyle]}>
          <View style={styles.totalDivider} />
          <Text style={styles.totalLabel}>TOTAL</Text>
          <View style={styles.totalValueRow}>
            <Text style={styles.totalDollar}>$</Text>
            <Text style={styles.totalValue}>{totalDisplay}</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: MULT_GLOW,
  },
  container: {
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingVertical: 28,
    backgroundColor: 'rgba(10, 10, 10, 0.93)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    minWidth: Math.min(SCREEN_W - 48, 300),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 20,
  },
  sectionLabel: {
    color: LABEL_COLOR,
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 4,
    marginBottom: 4,
  },
  baseValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  dollarSign: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 28,
    fontWeight: '700' as const,
    marginRight: 2,
  },
  baseValue: {
    color: BASE_COLOR,
    fontSize: 44,
    fontWeight: '900' as const,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
  },
  multContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  multRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  multSymbol: {
    color: MULT_COLOR,
    fontSize: 30,
    fontWeight: '800' as const,
    marginRight: 4,
  },
  multValue: {
    color: MULT_COLOR,
    fontSize: 40,
    fontWeight: '900' as const,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
    textShadowColor: 'rgba(255, 68, 68, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  multGlowLine: {
    width: 200,
    height: 2,
    backgroundColor: MULT_COLOR,
    marginTop: 10,
    borderRadius: 1,
    shadowColor: MULT_COLOR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  totalContainer: {
    alignItems: 'center',
  },
  totalDivider: {
    width: 240,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 14,
  },
  totalLabel: {
    color: TOTAL_COLOR,
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 4,
    marginBottom: 6,
  },
  totalValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalDollar: {
    color: TOTAL_COLOR,
    fontSize: 34,
    fontWeight: '700' as const,
    marginRight: 2,
    opacity: 0.7,
  },
  totalValue: {
    color: TOTAL_COLOR,
    fontSize: 52,
    fontWeight: '900' as const,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 255, 136, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
});
