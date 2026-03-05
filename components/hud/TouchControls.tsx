import React from 'react';
import { View, TouchableOpacity, Text, Platform, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useInput } from '@/contexts/InputContext';
import { GameColors } from '@/constants/colors';

function WebKeyHints() {
  return (
    <View style={styles.webHintsContainer}>
      <View style={styles.hintRow}>
        <Text style={styles.hintKey}>WASD</Text>
        <Text style={styles.hintLabel}>Pan</Text>
      </View>
      <View style={styles.hintRow}>
        <Text style={styles.hintKey}>Click</Text>
        <Text style={styles.hintLabel}>Fire</Text>
      </View>
      <View style={styles.hintRow}>
        <Text style={styles.hintKey}>Space</Text>
        <Text style={styles.hintLabel}>Hold Breath</Text>
      </View>
      <View style={styles.hintRow}>
        <Text style={styles.hintKey}>Z</Text>
        <Text style={styles.hintLabel}>Scope</Text>
      </View>
    </View>
  );
}

export default function TouchControls() {
  const {
    onBreathHoldStart,
    onBreathHoldEnd,
    onFire,
    onFireEnd,
    onScopeToggle,
    inputState,
  } = useInput();

  const scopeOn = inputState.isScopeActive;

  return (
    <View style={[styles.container, { pointerEvents: 'box-none' }]}>
      <View style={[styles.leftGroup, { pointerEvents: 'box-none' }]}>
        <TouchableOpacity
          style={[styles.button, styles.scopeButton, scopeOn && styles.scopeActive]}
          onPress={onScopeToggle}
          activeOpacity={0.7}
          testID="scope-button"
        >
          <MaterialCommunityIcons
            name={scopeOn ? "crosshairs-gps" : "crosshairs"}
            size={28}
            color={scopeOn ? GameColors.crosshairRed : GameColors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <View style={[styles.rightGroup, { pointerEvents: 'box-none' }]}>
        {scopeOn && (
          <TouchableOpacity
            style={[styles.button, inputState.isHoldingBreath && styles.breathActive]}
            onPressIn={onBreathHoldStart}
            onPressOut={onBreathHoldEnd}
            activeOpacity={0.7}
            testID="breath-button"
          >
            <MaterialCommunityIcons
              name="lungs"
              size={28}
              color={inputState.isHoldingBreath ? GameColors.breathFull : GameColors.textPrimary}
            />
          </TouchableOpacity>
        )}

        {scopeOn && (
          <TouchableOpacity
            style={[styles.button, styles.fireButton]}
            onPressIn={onFire}
            onPressOut={onFireEnd}
            activeOpacity={0.7}
            testID="fire-button"
          >
            <Ionicons name="locate" size={32} color={GameColors.crosshairRed} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const BUTTON_SIZE = 56;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  leftGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  rightGroup: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: 'rgba(20, 20, 30, 0.7)',
    borderWidth: 1.5,
    borderColor: GameColors.hudBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scopeButton: {
    borderWidth: 2,
  },
  scopeActive: {
    borderColor: GameColors.crosshairRed,
    backgroundColor: 'rgba(255, 50, 50, 0.15)',
  },
  buttonActive: {
    borderColor: GameColors.accentBlue,
    backgroundColor: 'rgba(34, 136, 255, 0.15)',
  },
  breathActive: {
    borderColor: GameColors.breathFull,
    backgroundColor: 'rgba(0, 204, 255, 0.15)',
  },
  fireButton: {
    width: BUTTON_SIZE + 8,
    height: BUTTON_SIZE + 8,
    borderRadius: (BUTTON_SIZE + 8) / 2,
    borderColor: GameColors.accentRed,
    borderWidth: 2,
  },
  webHintsContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(10, 10, 10, 0.6)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 4,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hintKey: {
    color: GameColors.textPrimary,
    fontSize: 11,
    fontWeight: '600' as const,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    minWidth: 44,
    textAlign: 'center',
  },
  hintLabel: {
    color: GameColors.textSecondary,
    fontSize: 11,
  },
});
