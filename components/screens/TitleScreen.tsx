import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { useGameState } from '@/contexts/GameStateContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function CrosshairDecoration() {
  const rotation = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
    opacity: interpolate(pulse.value, [0, 1], [0.15, 0.3]),
  }));

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-rotation.value * 0.5}deg` }],
    opacity: interpolate(pulse.value, [0, 1], [0.2, 0.4]),
  }));

  return (
    <View style={styles.crosshairContainer}>
      <Animated.View style={[styles.crosshairOuter, outerStyle]}>
        <View style={[styles.tickMark, styles.tickTop]} />
        <View style={[styles.tickMark, styles.tickBottom]} />
        <View style={[styles.tickMark, styles.tickLeft]} />
        <View style={[styles.tickMark, styles.tickRight]} />
        <View style={[styles.crosshairRing]} />
      </Animated.View>
      <Animated.View style={[styles.crosshairInner, innerStyle]}>
        <View style={[styles.innerTickMark, styles.tickTop]} />
        <View style={[styles.innerTickMark, styles.tickBottom]} />
        <View style={[styles.innerTickMark, styles.tickLeft]} />
        <View style={[styles.innerTickMark, styles.tickRight]} />
      </Animated.View>
      <View style={styles.crosshairDot} />
    </View>
  );
}

function ScanLine() {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(translateY.value, [0, 1], [-400, 400]) }],
    opacity: interpolate(translateY.value, [0, 0.1, 0.9, 1], [0, 0.08, 0.08, 0]),
  }));

  return <Animated.View style={[styles.scanLine, style]} />;
}

export default function TitleScreen() {
  const { startRun, openSettings, openGlossary } = useGameState();

  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);

  useEffect(() => {
    titleOpacity.value = withDelay(300, withTiming(1, { duration: 800 }));
    titleTranslateY.value = withDelay(300, withTiming(0, { duration: 800, easing: Easing.out(Easing.exp) }));
    subtitleOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));
    buttonsOpacity.value = withDelay(1200, withTiming(1, { duration: 600 }));
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const buttonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.gridOverlay}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.gridLineH, { top: `${(i + 1) * 12}%` as any }]} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.gridLineV, { left: `${(i + 1) * 16}%` as any }]} />
        ))}
      </View>

      <ScanLine />

      <CrosshairDecoration />

      <View style={styles.content}>
        <Animated.View style={[styles.titleGroup, titleStyle]}>
          <Text style={styles.titleTop}>SCOPE</Text>
          <Text style={styles.titleBottom}>IT OUT</Text>
        </Animated.View>

        <Animated.View style={subtitleStyle}>
          <View style={styles.subtitleLine}>
            <View style={styles.subtitleDash} />
            <Text style={styles.subtitle}>PRECISION ELIMINATION</Text>
            <View style={styles.subtitleDash} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.buttonGroup, buttonsStyle]}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={startRun}
          >
            <Ionicons name="locate-outline" size={22} color={GameColors.background} style={styles.buttonIcon} />
            <Text style={styles.primaryButtonText}>START MISSION</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
            onPress={openGlossary}
          >
            <Ionicons name="book-outline" size={20} color={GameColors.accentGold} style={styles.buttonIcon} />
            <Text style={[styles.secondaryButtonText, { color: GameColors.accentGold }]}>GLOSSARY</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
            onPress={openSettings}
          >
            <Ionicons name="settings-outline" size={20} color={GameColors.textSecondary} style={styles.buttonIcon} />
            <Text style={styles.secondaryButtonText}>SETTINGS</Text>
          </Pressable>
        </Animated.View>
      </View>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>v1.0</Text>
      </View>

      <View style={styles.cornerTL} />
      <View style={styles.cornerTR} />
      <View style={styles.cornerBL} />
      <View style={styles.cornerBR} />
    </View>
  );
}

const CORNER_SIZE = 24;
const CORNER_THICKNESS = 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    overflow: 'hidden',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: GameColors.accentRed,
  },
  crosshairContainer: {
    position: 'absolute',
    top: '25%',
    alignSelf: 'center',
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crosshairOuter: {
    position: 'absolute',
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crosshairRing: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(255, 34, 68, 0.2)',
  },
  crosshairInner: {
    position: 'absolute',
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crosshairDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: GameColors.accentRed,
    opacity: 0.6,
  },
  tickMark: {
    position: 'absolute',
    backgroundColor: GameColors.accentRed,
  },
  innerTickMark: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 34, 68, 0.5)',
  },
  tickTop: {
    width: 2,
    height: 16,
    top: 0,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -1,
  },
  tickBottom: {
    width: 2,
    height: 16,
    bottom: 0,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -1,
  },
  tickLeft: {
    width: 16,
    height: 2,
    left: 0,
    top: '50%',
    marginTop: -1,
  },
  tickRight: {
    width: 16,
    height: 2,
    right: 0,
    top: '50%',
    marginTop: -1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  titleGroup: {
    alignItems: 'center',
    marginBottom: 16,
  },
  titleTop: {
    fontFamily: PIXEL_FONT,
    fontSize: 36,
    color: GameColors.textPrimary,
    letterSpacing: 8,
    textShadowColor: 'rgba(255, 34, 68, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleBottom: {
    fontFamily: PIXEL_FONT,
    fontSize: 36,
    color: GameColors.accentRed,
    letterSpacing: 8,
    textShadowColor: 'rgba(255, 34, 68, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  subtitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 60,
  },
  subtitleDash: {
    width: 20,
    height: 1,
    backgroundColor: GameColors.textMuted,
    marginHorizontal: 12,
  },
  subtitle: {
    fontFamily: PIXEL_FONT,
    fontSize: 7,
    color: GameColors.textMuted,
    letterSpacing: 3,
  },
  buttonGroup: {
    width: '100%',
    maxWidth: 280,
    gap: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GameColors.accentRed,
    paddingVertical: 16,
    borderRadius: 4,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    fontFamily: PIXEL_FONT,
    fontSize: 10,
    color: GameColors.background,
    letterSpacing: 2,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    paddingVertical: 14,
    borderRadius: 4,
  },
  secondaryButtonPressed: {
    opacity: 0.6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  secondaryButtonText: {
    fontFamily: PIXEL_FONT,
    fontSize: 9,
    color: GameColors.textSecondary,
    letterSpacing: 2,
  },
  buttonIcon: {
    marginRight: 10,
  },
  versionContainer: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  versionText: {
    fontFamily: PIXEL_FONT,
    fontSize: 7,
    color: GameColors.textMuted,
    letterSpacing: 2,
  },
  cornerTL: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.3)',
  },
  cornerTR: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.3)',
  },
  cornerBL: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.3)',
  },
  cornerBR: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.3)',
  },
});
