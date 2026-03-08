import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { useGameState } from '@/contexts/GameStateContext';
import { getItemDefinition } from '@/engine/itemSystem';

export default function GameOverScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const { currentLevel, totalRunScore, ownedItems, startRun, returnToMenu } = useGameState();

  const permanentItems = ownedItems
    .map(o => getItemDefinition(o.definitionId))
    .filter((d): d is NonNullable<typeof d> => d !== undefined && d.duration === 'permanent');

  return (
    <View style={[styles.container, { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 }]}>
      <View style={styles.scanlineOverlay} />

      <View style={styles.headerSection}>
        <Ionicons name="skull-outline" size={48} color={GameColors.accentRed} />
        <Text style={styles.title}>RUN OVER</Text>
        <View style={styles.headerLine} />
        <Text style={styles.subtitle}>SCORE THRESHOLD NOT MET</Text>
      </View>

      <View style={styles.summaryPanel}>
        <Text style={styles.panelHeader}>RUN SUMMARY</Text>
        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>LEVEL REACHED</Text>
          <Text style={styles.statValue}>{currentLevel}</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>TOTAL SCORE</Text>
          <Text style={[styles.statValue, { color: GameColors.cashGreen }]}>
            ${totalRunScore.toLocaleString()}
          </Text>
        </View>

        {permanentItems.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.itemsLabel}>ITEMS COLLECTED</Text>
            <View style={styles.itemsRow}>
              {permanentItems.map((item, i) => (
                <View key={i} style={styles.itemBadge}>
                  <Text style={styles.itemName}>{item.name}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
          onPress={startRun}
          testID="try-again-button"
        >
          <Ionicons name="reload" size={20} color={GameColors.background} />
          <Text style={styles.primaryButtonText}>TRY AGAIN</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={returnToMenu}
          testID="main-menu-button"
        >
          <Ionicons name="home-outline" size={20} color={GameColors.textSecondary} />
          <Text style={styles.secondaryButtonText}>MAIN MENU</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  scanlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 0, 0, 0.03)',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 22,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentRed,
    letterSpacing: 4,
    marginTop: 12,
  },
  headerLine: {
    width: 200,
    height: 2,
    backgroundColor: GameColors.accentRed,
    marginVertical: 12,
    opacity: 0.6,
  },
  subtitle: {
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 4,
  },
  summaryPanel: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: GameColors.uiPanelBg,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    borderRadius: 4,
    padding: 20,
    marginBottom: 40,
  },
  panelHeader: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    letterSpacing: 3,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: GameColors.uiPanelBorder,
    marginVertical: 14,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    color: GameColors.textPrimary,
  },
  itemsLabel: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    letterSpacing: 2,
    marginBottom: 8,
  },
  itemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemBadge: {
    backgroundColor: 'rgba(255, 170, 0, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 170, 0, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  itemName: {
    color: GameColors.accentGold,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
  },
  actions: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: GameColors.accentRed,
    paddingVertical: 16,
    borderRadius: 4,
  },
  primaryButtonText: {
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    color: GameColors.background,
    letterSpacing: 2,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    paddingVertical: 14,
    borderRadius: 4,
  },
  secondaryButtonText: {
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    letterSpacing: 2,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
