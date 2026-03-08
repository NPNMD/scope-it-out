import React, { useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, PanResponder, LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';

const MIN_VALUE = 0.5;
const MAX_VALUE = 2.0;
const STEP = 0.05;
const THUMB_SIZE = 28;

function CustomSlider({
  value,
  onValueChange,
  onSlidingComplete,
}: {
  value: number;
  onValueChange: (v: number) => void;
  onSlidingComplete: (v: number) => void;
}) {
  const trackWidth = useRef(0);
  const currentValue = useRef(value);

  const clampAndStep = (raw: number) => {
    const clamped = Math.max(MIN_VALUE, Math.min(MAX_VALUE, raw));
    return Math.round(clamped / STEP) * STEP;
  };

  const fractionFromValue = (v: number) => (v - MIN_VALUE) / (MAX_VALUE - MIN_VALUE);

  const valueFromFraction = (f: number) => MIN_VALUE + f * (MAX_VALUE - MIN_VALUE);

  const handleLayout = (e: LayoutChangeEvent) => {
    trackWidth.current = e.nativeEvent.layout.width;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        if (trackWidth.current > 0) {
          const x = e.nativeEvent.locationX;
          const fraction = Math.max(0, Math.min(1, x / trackWidth.current));
          const newVal = clampAndStep(valueFromFraction(fraction));
          currentValue.current = newVal;
          onValueChange(newVal);
        }
      },
      onPanResponderMove: (e) => {
        if (trackWidth.current > 0) {
          const x = e.nativeEvent.locationX;
          const fraction = Math.max(0, Math.min(1, x / trackWidth.current));
          const newVal = clampAndStep(valueFromFraction(fraction));
          if (newVal !== currentValue.current) {
            currentValue.current = newVal;
            onValueChange(newVal);
          }
        }
      },
      onPanResponderRelease: () => {
        onSlidingComplete(currentValue.current);
      },
      onPanResponderTerminate: () => {
        onSlidingComplete(currentValue.current);
      },
    })
  ).current;

  const fraction = fractionFromValue(value);

  return (
    <View
      style={sliderStyles.container}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
    >
      <View style={sliderStyles.track}>
        <View style={[sliderStyles.filledTrack, { width: `${fraction * 100}%` }]} />
      </View>
      <View
        style={[
          sliderStyles.thumb,
          { left: `${fraction * 100}%`, marginLeft: -THUMB_SIZE / 2 },
        ]}
      />
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    backgroundColor: GameColors.hudBorder,
    borderRadius: 2,
    overflow: 'hidden',
  },
  filledTrack: {
    height: '100%',
    backgroundColor: GameColors.accentGold,
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: GameColors.accentGold,
    top: (40 - THUMB_SIZE) / 2,
  },
});

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { inputState, setSensitivity } = useInput();
  const { closeSettings } = useGameState();
  const [localSensitivity, setLocalSensitivity] = useState(inputState.sensitivity);

  const handleSensitivityChange = useCallback((value: number) => {
    setLocalSensitivity(value);
  }, []);

  const handleSensitivityComplete = useCallback((value: number) => {
    setLocalSensitivity(value);
    setSensitivity(value);
  }, [setSensitivity]);

  const getSensitivityLabel = (val: number): string => {
    if (val <= 0.7) return 'Low';
    if (val <= 1.3) return 'Medium';
    if (val <= 1.7) return 'High';
    return 'Very High';
  };

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === 'web' ? 67 : insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={closeSettings} style={styles.backButton} testID="settings-back">
          <Ionicons name="arrow-back" size={24} color={GameColors.textPrimary} />
        </Pressable>
        <Text style={styles.title}>SETTINGS</Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.content}>
        <View style={styles.settingCard}>
          <View style={styles.settingHeader}>
            <Ionicons name="move" size={20} color={GameColors.accentGold} />
            <Text style={styles.settingLabel}>SCOPE SENSITIVITY</Text>
          </View>
          <Text style={styles.settingDescription}>
            Adjust how fast the scope moves when dragging
          </Text>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderBound}>0.5</Text>
            <View style={styles.sliderContainer}>
              <CustomSlider
                value={localSensitivity}
                onValueChange={handleSensitivityChange}
                onSlidingComplete={handleSensitivityComplete}
              />
            </View>
            <Text style={styles.sliderBound}>2.0</Text>
          </View>
          <View style={styles.valueRow}>
            <Text style={styles.valueText}>{localSensitivity.toFixed(2)}</Text>
            <Text style={styles.valueLabel}>{getSensitivityLabel(localSensitivity)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: GameColors.hudBorder,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: PIXEL_FONT,
    fontSize: 11,
    color: GameColors.textPrimary,
    letterSpacing: 3,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  settingCard: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    padding: 20,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  settingLabel: {
    fontFamily: PIXEL_FONT,
    fontSize: 9,
    color: GameColors.textPrimary,
    letterSpacing: 2,
  },
  settingDescription: {
    fontFamily: PIXEL_FONT,
    fontSize: 8,
    color: GameColors.textSecondary,
    marginBottom: 20,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderContainer: {
    flex: 1,
  },
  sliderBound: {
    fontFamily: PIXEL_FONT,
    fontSize: 7,
    color: GameColors.textMuted,
    width: 32,
    textAlign: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: GameColors.uiPanelBorder,
  },
  valueText: {
    fontFamily: PIXEL_FONT,
    fontSize: 16,
    color: GameColors.accentGold,
  },
  valueLabel: {
    fontFamily: PIXEL_FONT,
    fontSize: 9,
    color: GameColors.textSecondary,
    letterSpacing: 1,
  },
});
