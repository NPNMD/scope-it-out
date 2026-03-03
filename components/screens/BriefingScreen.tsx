import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameState } from '@/contexts/GameStateContext';
import { TARGET_NAMES, TARGET_DESCRIPTORS, getTargetAsset } from '@/engine/assetRegistry';
import { getDifficultyLabel } from '@/engine/contractManager';
import { GameColors } from '@/constants/colors';

export default function BriefingScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const { currentContract, startContract } = useGameState();

  if (!currentContract) return null;

  const { targetIndex, difficulty, timeLimit, reward, contractIndex } = currentContract;
  const targetName = TARGET_NAMES[targetIndex] ?? 'Unknown';
  const descriptors = TARGET_DESCRIPTORS[targetIndex] ?? [];
  const diffLabel = getDifficultyLabel(difficulty);
  const portraitSource = getTargetAsset(targetIndex);

  return (
    <View style={[styles.container, { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 }]}>
      <Text style={styles.headerLabel}>CLASSIFIED</Text>
      <Text style={styles.contractNumber}>CONTRACT #{contractIndex + 1}</Text>

      <View style={styles.dossierCard}>
        <View style={styles.portraitSection}>
          {portraitSource && (
            <View style={styles.portraitClip}>
              <Image
                source={portraitSource as any}
                style={styles.portrait}
                resizeMode="cover"
              />
            </View>
          )}
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.targetLabel}>TARGET</Text>
          <Text style={styles.targetName}>{targetName}</Text>

          <View style={styles.divider} />

          <Text style={styles.descriptorLabel}>IDENTIFYING FEATURES</Text>
          {descriptors.map((desc, i) => (
            <View key={i} style={styles.descriptorRow}>
              <Text style={styles.bullet}>{'>'}</Text>
              <Text style={styles.descriptorText}>{desc}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>DIFFICULTY</Text>
          <Text style={[styles.detailValue, { color: getDifficultyColor(difficulty) }]}>{diffLabel}</Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>TIME LIMIT</Text>
          <Text style={styles.detailValue}>{timeLimit}s</Text>
        </View>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>REWARD</Text>
          <Text style={[styles.detailValue, { color: GameColors.cashGreen }]}>${reward}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.acceptButton}
        onPress={startContract}
        activeOpacity={0.7}
        testID="accept-contract-button"
      >
        <Text style={styles.acceptText}>ACCEPT CONTRACT</Text>
      </TouchableOpacity>
    </View>
  );
}

function getDifficultyColor(difficulty: number): string {
  if (difficulty <= 2) return GameColors.tierSafe;
  if (difficulty <= 4) return '#FFAA00';
  if (difficulty <= 6) return GameColors.tierRisky;
  if (difficulty <= 8) return '#FF6644';
  return GameColors.tierDeadly;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerLabel: {
    color: GameColors.accentRed,
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 6,
    marginBottom: 4,
  },
  contractNumber: {
    color: GameColors.textSecondary,
    fontSize: 12,
    letterSpacing: 3,
    marginBottom: 24,
  },
  dossierCard: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  portraitSection: {
    width: 96,
    height: 96,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  portraitClip: {
    width: 80,
    height: 80,
    overflow: 'hidden',
  },
  portrait: {
    width: 400,
    height: 320,
    marginLeft: 0,
    marginTop: 0,
  },
  infoSection: {
    flex: 1,
  },
  targetLabel: {
    color: GameColors.textSecondary,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 2,
  },
  targetName: {
    color: GameColors.textPrimary,
    fontSize: 22,
    fontWeight: '700' as const,
  },
  divider: {
    height: 1,
    backgroundColor: GameColors.hudBorder,
    marginVertical: 10,
  },
  descriptorLabel: {
    color: GameColors.textSecondary,
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 6,
  },
  descriptorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 3,
  },
  bullet: {
    color: GameColors.accentGold,
    fontSize: 12,
    marginRight: 6,
    fontWeight: '700' as const,
  },
  descriptorText: {
    color: GameColors.textPrimary,
    fontSize: 13,
    flex: 1,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    maxWidth: 400,
    marginBottom: 32,
  },
  detailBox: {
    flex: 1,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 12,
    alignItems: 'center',
  },
  detailLabel: {
    color: GameColors.textSecondary,
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 4,
  },
  detailValue: {
    color: GameColors.textPrimary,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  acceptButton: {
    backgroundColor: GameColors.accentRed,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 3,
  },
});
