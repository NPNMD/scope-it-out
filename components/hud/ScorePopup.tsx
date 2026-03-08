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
import { PIXEL_FONT } from '@/constants/fonts';

const { width: SCREEN_W } = Dimensions.get('window');

interface ScorePopupProps {
  baseCash: number;
  multiplier: number;
  visible: boolean;
  onComplete?: () => void;
  mode?: 'full' | 'quick';
  runningTotal?: number;
}

const MULT_COLOR = '#FF4444';
const MULT_GLOW = '#FFD700';
const TOTAL_COLOR = GameColors.cashGreen;
const BASE_COLOR = '#FFFFFF';
const LABEL_COLOR = GameColors.textMuted;
const CHIP_BG = 'rgba(30, 30, 60, 0.95)';
const CHIP_BORDER = 'rgba(100, 100, 180, 0.4)';

const QUICK_BASE_DELAY = 100;
const QUICK_BASE_DURATION = 300;
const QUICK_MULT_DELAY = QUICK_BASE_DELAY + QUICK_BASE_DURATION + 100;
const QUICK_MULT_DURATION = 200;
const QUICK_MULT_IMPACT = QUICK_MULT_DELAY + 80;
const QUICK_EQUALS_DELAY = QUICK_MULT_IMPACT + 250;
const QUICK_TOTAL_DELAY = QUICK_EQUALS_DELAY + 120;
const QUICK_TOTAL_DURATION = 250;
const QUICK_TOTAL_IMPACT = QUICK_TOTAL_DELAY + 60;
const QUICK_FLYOUT_DELAY = QUICK_TOTAL_IMPACT + 500;
const QUICK_FLYOUT_DURATION = 350;
const QUICK_TOTAL_MS = QUICK_FLYOUT_DELAY + QUICK_FLYOUT_DURATION + 100;

const FULL_BASE_DELAY = 200;
const FULL_BASE_DURATION = 600;
const FULL_MULT_DELAY = FULL_BASE_DELAY + FULL_BASE_DURATION + 300;
const FULL_MULT_DURATION = 400;
const FULL_MULT_IMPACT = FULL_MULT_DELAY + 100;
const FULL_EQUALS_DELAY = FULL_MULT_IMPACT + 350;
const FULL_TOTAL_DELAY = FULL_EQUALS_DELAY + 180;
const FULL_TOTAL_DURATION = 450;
const FULL_TOTAL_IMPACT = FULL_TOTAL_DELAY + 80;
const FULL_FLYOUT_DELAY = FULL_TOTAL_IMPACT + 600;
const FULL_FLYOUT_DURATION = 450;
const FULL_TOTAL_MS = FULL_FLYOUT_DELAY + FULL_FLYOUT_DURATION + 100;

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

export default function ScorePopup({ baseCash, multiplier, visible, onComplete, mode = 'full', runningTotal }: ScorePopupProps) {
  const total = Math.round(baseCash * multiplier);
  const isQuick = mode === 'quick';

  const BASE_DELAY = isQuick ? QUICK_BASE_DELAY : FULL_BASE_DELAY;
  const BASE_DURATION = isQuick ? QUICK_BASE_DURATION : FULL_BASE_DURATION;
  const MULT_DELAY = isQuick ? QUICK_MULT_DELAY : FULL_MULT_DELAY;
  const MULT_DURATION = isQuick ? QUICK_MULT_DURATION : FULL_MULT_DURATION;
  const MULT_IMPACT = isQuick ? QUICK_MULT_IMPACT : FULL_MULT_IMPACT;
  const EQUALS_DELAY = isQuick ? QUICK_EQUALS_DELAY : FULL_EQUALS_DELAY;
  const TOTAL_DELAY = isQuick ? QUICK_TOTAL_DELAY : FULL_TOTAL_DELAY;
  const TOTAL_DURATION = isQuick ? QUICK_TOTAL_DURATION : FULL_TOTAL_DURATION;
  const TOTAL_IMPACT = isQuick ? QUICK_TOTAL_IMPACT : FULL_TOTAL_IMPACT;
  const FLYOUT_DELAY = isQuick ? QUICK_FLYOUT_DELAY : FULL_FLYOUT_DELAY;
  const FLYOUT_DURATION = isQuick ? QUICK_FLYOUT_DURATION : FULL_FLYOUT_DURATION;
  const ANIM_TOTAL_MS = isQuick ? QUICK_TOTAL_MS : FULL_TOTAL_MS;

  const containerOpacity = useSharedValue(0);
  const containerScale = useSharedValue(0.8);

  const baseChipOpacity = useSharedValue(0);
  const baseChipScale = useSharedValue(0.5);
  const baseChipTranslateX = useSharedValue(-40);

  const multChipOpacity = useSharedValue(0);
  const multChipScale = useSharedValue(0.3);
  const multChipTranslateX = useSharedValue(40);

  const operatorOpacity = useSharedValue(0);
  const operatorScale = useSharedValue(0.3);

  const equalsOpacity = useSharedValue(0);
  const equalsScale = useSharedValue(0.5);

  const totalOpacity = useSharedValue(0);
  const totalScale = useSharedValue(0.5);

  const flyoutY = useSharedValue(0);
  const flyoutOpacity = useSharedValue(1);

  const flashOpacity = useSharedValue(0);
  const multPulseScale = useSharedValue(1);

  const runningTotalOpacity = useSharedValue(0);

  const baseDisplay = useCountUp(baseCash, BASE_DELAY, BASE_DURATION, visible);
  const multDisplay = useCountUp(multiplier, MULT_DELAY, MULT_DURATION, visible, true);
  const totalDisplay = useCountUp(total, TOTAL_DELAY, TOTAL_DURATION, visible);

  const handleComplete = useCallback(() => {
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (!visible) {
      containerOpacity.value = 0;
      containerScale.value = 0.8;
      baseChipOpacity.value = 0;
      baseChipScale.value = 0.5;
      baseChipTranslateX.value = -40;
      multChipOpacity.value = 0;
      multChipScale.value = 0.3;
      multChipTranslateX.value = 40;
      operatorOpacity.value = 0;
      operatorScale.value = 0.3;
      equalsOpacity.value = 0;
      equalsScale.value = 0.5;
      totalOpacity.value = 0;
      totalScale.value = 0.5;
      flyoutY.value = 0;
      flyoutOpacity.value = 1;
      flashOpacity.value = 0;
      multPulseScale.value = 1;
      runningTotalOpacity.value = 0;
      return;
    }

    containerOpacity.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) });
    containerScale.value = withSpring(1, { damping: 14, stiffness: 220 });

    baseChipOpacity.value = withDelay(BASE_DELAY, withTiming(1, { duration: 100 }));
    baseChipScale.value = withDelay(
      BASE_DELAY,
      withSequence(
        withTiming(1.2, { duration: 80, easing: Easing.out(Easing.cubic) }),
        withSpring(1, { damping: 8, stiffness: 200 })
      )
    );
    baseChipTranslateX.value = withDelay(
      BASE_DELAY,
      withSpring(0, { damping: 12, stiffness: 280 })
    );

    operatorOpacity.value = withDelay(MULT_DELAY - 50, withTiming(1, { duration: 80 }));
    operatorScale.value = withDelay(
      MULT_DELAY - 50,
      withSequence(
        withSpring(1.3, { damping: 6, stiffness: 400 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      )
    );

    multChipOpacity.value = withDelay(MULT_DELAY, withTiming(1, { duration: 80 }));
    multChipScale.value = withDelay(
      MULT_DELAY,
      withSequence(
        withTiming(1.8, { duration: 60, easing: Easing.out(Easing.cubic) }),
        withSpring(1, { damping: 6, stiffness: 180 })
      )
    );
    multChipTranslateX.value = withDelay(
      MULT_DELAY,
      withSpring(0, { damping: 10, stiffness: 300 })
    );

    flashOpacity.value = withDelay(
      MULT_IMPACT,
      withSequence(
        withTiming(0.5, { duration: 40, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) })
      )
    );

    multPulseScale.value = withDelay(
      MULT_IMPACT,
      withSequence(
        withTiming(1.08, { duration: 60, easing: Easing.out(Easing.cubic) }),
        withSpring(1, { damping: 8, stiffness: 200 })
      )
    );

    equalsOpacity.value = withDelay(EQUALS_DELAY, withTiming(1, { duration: 80 }));
    equalsScale.value = withDelay(
      EQUALS_DELAY,
      withSequence(
        withTiming(1.3, { duration: 60, easing: Easing.out(Easing.cubic) }),
        withSpring(1, { damping: 12, stiffness: 250 })
      )
    );

    totalOpacity.value = withDelay(TOTAL_DELAY, withTiming(1, { duration: 100 }));
    totalScale.value = withDelay(
      TOTAL_DELAY,
      withSequence(
        withTiming(1.6, { duration: 80, easing: Easing.out(Easing.cubic) }),
        withSpring(1.0, { damping: 5, stiffness: 160 })
      )
    );

    multPulseScale.value = withDelay(
      TOTAL_IMPACT,
      withSequence(
        withTiming(1.06, { duration: 50 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      )
    );

    flashOpacity.value = withDelay(
      TOTAL_IMPACT,
      withSequence(
        withTiming(0.3, { duration: 30 }),
        withTiming(0, { duration: 180 })
      )
    );

    if (runningTotal !== undefined) {
      runningTotalOpacity.value = withDelay(TOTAL_IMPACT + 200, withTiming(1, { duration: 300 }));
    }

    flyoutY.value = withDelay(
      FLYOUT_DELAY,
      withTiming(-100, { duration: FLYOUT_DURATION, easing: Easing.in(Easing.cubic) })
    );
    flyoutOpacity.value = withDelay(
      FLYOUT_DELAY,
      withTiming(0, { duration: FLYOUT_DURATION, easing: Easing.in(Easing.quad) })
    );

    const timer = setTimeout(handleComplete, ANIM_TOTAL_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value * flyoutOpacity.value,
    transform: [
      { scale: containerScale.value * multPulseScale.value },
      { translateY: flyoutY.value },
    ],
  }));

  const baseChipAnimStyle = useAnimatedStyle(() => ({
    opacity: baseChipOpacity.value,
    transform: [
      { scale: baseChipScale.value },
      { translateX: baseChipTranslateX.value },
    ],
  }));

  const operatorAnimStyle = useAnimatedStyle(() => ({
    opacity: operatorOpacity.value,
    transform: [{ scale: operatorScale.value }],
  }));

  const multChipAnimStyle = useAnimatedStyle(() => ({
    opacity: multChipOpacity.value,
    transform: [
      { scale: multChipScale.value },
      { translateX: multChipTranslateX.value },
    ],
  }));

  const equalsAnimStyle = useAnimatedStyle(() => ({
    opacity: equalsOpacity.value,
    transform: [{ scale: equalsScale.value }],
  }));

  const totalAnimStyle = useAnimatedStyle(() => ({
    opacity: totalOpacity.value,
    transform: [{ scale: totalScale.value }],
  }));

  const flashAnimStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const runningTotalAnimStyle = useAnimatedStyle(() => ({
    opacity: runningTotalOpacity.value,
  }));

  if (!visible) return null;

  const chipFontSize = isQuick ? 20 : 28;
  const multFontSize = isQuick ? 18 : 26;
  const totalFontSize = isQuick ? 24 : 32;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View style={[styles.flashOverlay, flashAnimStyle]} />

      <Animated.View style={[styles.container, containerAnimStyle]}>
        <Animated.View style={[styles.equationRow]}>
          <Animated.View style={[styles.chip, styles.baseChip, baseChipAnimStyle]}>
            <Text style={styles.chipLabel}>BASE</Text>
            <View style={styles.chipValueRow}>
              <Text style={[styles.chipDollar, { fontSize: chipFontSize * 0.6 }]}>$</Text>
              <Text style={[styles.chipValue, { fontSize: chipFontSize }]}>{baseDisplay}</Text>
            </View>
          </Animated.View>

          <Animated.View style={[styles.operatorChip, operatorAnimStyle]}>
            <Text style={styles.operatorSymbol}>x</Text>
          </Animated.View>

          <Animated.View style={[styles.chip, styles.multChip, multChipAnimStyle]}>
            <Text style={[styles.chipLabel, { color: MULT_COLOR }]}>MULT</Text>
            <Text style={[styles.multChipValue, { fontSize: multFontSize }]}>{multDisplay}</Text>
          </Animated.View>
        </Animated.View>

        <Animated.View style={[styles.equalsRow, equalsAnimStyle]}>
          <View style={styles.equalsLine} />
          <Text style={styles.equalsSymbol}>=</Text>
          <View style={styles.equalsLine} />
        </Animated.View>

        <Animated.View style={[styles.totalChip, totalAnimStyle]}>
          <View style={styles.totalValueRow}>
            <Text style={[styles.totalDollar, { fontSize: totalFontSize * 0.65 }]}>$</Text>
            <Text style={[styles.totalValue, { fontSize: totalFontSize }]}>{totalDisplay}</Text>
          </View>
        </Animated.View>

        {runningTotal !== undefined && (
          <Animated.View style={[styles.runningTotalRow, runningTotalAnimStyle]}>
            <Text style={styles.runningTotalLabel}>LEVEL TOTAL</Text>
            <Text style={styles.runningTotalValue}>${runningTotal.toLocaleString()}</Text>
          </Animated.View>
        )}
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
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
  },
  equationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    minWidth: 80,
  },
  baseChip: {
    backgroundColor: CHIP_BG,
    borderColor: CHIP_BORDER,
    shadowColor: '#4444FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  multChip: {
    backgroundColor: 'rgba(60, 15, 15, 0.95)',
    borderColor: 'rgba(255, 68, 68, 0.5)',
    shadowColor: MULT_COLOR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  chipLabel: {
    color: LABEL_COLOR,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    letterSpacing: 3,
    marginBottom: 2,
  },
  chipValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  chipDollar: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontFamily: PIXEL_FONT,
    marginRight: 1,
  },
  chipValue: {
    color: BASE_COLOR,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
  },
  multChipValue: {
    color: MULT_COLOR,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
    textShadowColor: 'rgba(255, 68, 68, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  operatorChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 68, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  operatorSymbol: {
    color: MULT_COLOR,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
  },
  equalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: Math.min(SCREEN_W - 80, 280),
  },
  equalsLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 1,
  },
  equalsSymbol: {
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: 14,
    fontFamily: PIXEL_FONT,
  },
  totalChip: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 40, 20, 0.95)',
    borderWidth: 2,
    borderColor: 'rgba(0, 255, 136, 0.4)',
    shadowColor: TOTAL_COLOR,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  totalValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalDollar: {
    color: TOTAL_COLOR,
    fontFamily: PIXEL_FONT,
    marginRight: 2,
    opacity: 0.7,
  },
  totalValue: {
    color: TOTAL_COLOR,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 255, 136, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  runningTotalRow: {
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  runningTotalLabel: {
    color: GameColors.textMuted,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
    marginBottom: 2,
  },
  runningTotalValue: {
    color: GameColors.accentGold,
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
});
