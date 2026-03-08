import React from 'react';
import { View, TouchableOpacity, Text, Platform, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';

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

function BulletDisplay({ bullets, maxBullets }: { bullets: number; maxBullets: number }) {
  const icons = [];
  for (let i = 0; i < maxBullets; i++) {
    const spent = i >= bullets;
    icons.push(
      <View key={i} style={[styles.bulletIcon, spent && styles.bulletSpent]}>
        <MaterialCommunityIcons
          name="bullet"
          size={18}
          color={spent ? GameColors.textMuted : GameColors.accentGold}
        />
      </View>
    );
  }
  return (
    <View style={styles.bulletContainer}>
      <View style={styles.bulletRow}>{icons}</View>
      <Text style={styles.bulletText}>{bullets}</Text>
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

  const { bulletsRemaining, effectiveBulletsPerBounty } = useGameState();

  const scopeOn = inputState.isScopeActive;
  const noBullets = bulletsRemaining <= 0;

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

        {scopeOn && (
          <BulletDisplay bullets={bulletsRemaining} maxBullets={effectiveBulletsPerBounty} />
        )}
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
            style={[styles.button, styles.fireButton, noBullets && styles.fireDisabled]}
            onPressIn={noBullets ? undefined : onFire}
            onPressOut={noBullets ? undefined : onFireEnd}
            activeOpacity={noBullets ? 1 : 0.7}
            disabled={noBullets}
            testID="fire-button"
          >
            <Ionicons name="locate" size={32} color={noBullets ? GameColors.textMuted : GameColors.crosshairRed} />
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
  fireDisabled: {
    borderColor: GameColors.textMuted,
    backgroundColor: 'rgba(20, 20, 30, 0.4)',
    opacity: 0.5,
  },
  bulletContainer: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: 'rgba(20, 20, 30, 0.7)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
  },
  bulletRow: {
    flexDirection: 'row' as const,
    gap: 2,
  },
  bulletIcon: {
    width: 20,
    height: 20,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  bulletSpent: {
    opacity: 0.3,
  },
  bulletText: {
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    fontSize: 7,
    marginTop: 2,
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
    fontFamily: PIXEL_FONT,
    color: GameColors.textPrimary,
    fontSize: 7,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    minWidth: 44,
    textAlign: 'center',
  },
  hintLabel: {
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    fontSize: 7,
  },
});
