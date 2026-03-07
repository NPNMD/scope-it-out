import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameState } from '@/contexts/GameStateContext';
import { TARGET_NAMES, TARGET_DESCRIPTORS, getTargetAsset } from '@/engine/assetRegistry';
import { GameColors } from '@/constants/colors';

export default function BriefingScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const {
    targetIndex,
    currentLevel,
    currentBountyIndex,
    totalBounties,
    bulletsRemaining,
    effectiveBulletsPerBounty,
    levelScore,
    levelConfig,
    startBounty,
  } = useGameState();

  const targetName = TARGET_NAMES[targetIndex] ?? 'Unknown';
  const descriptors = TARGET_DESCRIPTORS[targetIndex] ?? [];
  const portraitSource = getTargetAsset(targetIndex);
  const threshold = levelConfig?.threshold ?? 0;

  return (
    <View style={[styles.container, { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 }]}>
      <View style={styles.bountyHeader}>
        <Text style={styles.headerLabel}>BOUNTY</Text>
        <Text style={styles.bountyCount}>{currentBountyIndex + 1} / {totalBounties}</Text>
      </View>
      <Text style={styles.levelLabel}>LEVEL {currentLevel}</Text>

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
          <Ionicons name="disc-outline" size={16} color={GameColors.accentGold} />
          <Text style={styles.detailLabel}>BULLETS</Text>
          <Text style={styles.detailValue}>{effectiveBulletsPerBounty}</Text>
        </View>
        <View style={styles.detailBox}>
          <Ionicons name="time-outline" size={16} color={GameColors.textSecondary} />
          <Text style={styles.detailLabel}>TIME</Text>
          <Text style={styles.detailValue}>{levelConfig?.timeLimit ?? 90}s</Text>
        </View>
        <View style={styles.detailBox}>
          <Ionicons name="cash-outline" size={16} color={GameColors.cashGreen} />
          <Text style={styles.detailLabel}>BASE</Text>
          <Text style={[styles.detailValue, { color: GameColors.cashGreen }]}>${levelConfig?.baseCashPerBounty ?? 0}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>LEVEL PROGRESS</Text>
          <Text style={styles.progressValues}>
            <Text style={{ color: GameColors.cashGreen }}>${levelScore.toLocaleString()}</Text>
            <Text style={{ color: GameColors.textMuted }}> / ${threshold.toLocaleString()}</Text>
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min((levelScore / Math.max(threshold, 1)) * 100, 100)}%` },
            ]}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.acceptButton}
        onPress={startBounty}
        activeOpacity={0.7}
        testID="accept-contract-button"
      >
        <Ionicons name="crosshair-outline" size={20} color="#FFFFFF" />
        <Text style={styles.acceptText}>BEGIN HUNT</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  bountyHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 2,
  },
  headerLabel: {
    color: GameColors.accentRed,
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 6,
  },
  bountyCount: {
    color: GameColors.textPrimary,
    fontSize: 18,
    fontWeight: '800' as const,
  },
  levelLabel: {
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
    marginBottom: 20,
  },
  detailBox: {
    flex: 1,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  detailLabel: {
    color: GameColors.textSecondary,
    fontSize: 9,
    letterSpacing: 2,
  },
  detailValue: {
    color: GameColors.textPrimary,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  progressSection: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 32,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressLabel: {
    color: GameColors.textSecondary,
    fontSize: 10,
    letterSpacing: 2,
  },
  progressValues: {
    fontSize: 13,
    fontWeight: '700' as const,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GameColors.cashGreen,
    borderRadius: 3,
  },
  acceptButton: {
    backgroundColor: GameColors.accentRed,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700' as const,
    letterSpacing: 3,
  },
});
