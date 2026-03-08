import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGameState } from '@/contexts/GameStateContext';
import { TARGET_NAMES, TARGET_DESCRIPTORS, getTargetAsset } from '@/engine/assetRegistry';
import {
  getOwnedConsumables,
  getOwnedPermanentItems,
  getItemDefinition,
  getItemStatTags,
} from '@/engine/itemSystem';
import {
  getWeaponDefinition,
  WEAPON_CLASS_COLORS,
} from '@/engine/weaponSystem';
import { GameColors } from '@/constants/colors';
import { ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';

export default function BriefingScreen() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const {
    targetIndex,
    targetIndices,
    targetsPerBounty,
    currentLevel,
    currentBountyIndex,
    totalBounties,
    bulletsRemaining,
    effectiveBulletsPerBounty,
    levelScore,
    levelConfig,
    ownedItems,
    activeConsumableIds,
    equippedWeaponId,
    useConsumable,
    startBounty,
  } = useGameState();

  const consumables = getOwnedConsumables(ownedItems);
  const permanentItems = getOwnedPermanentItems(ownedItems);
  const weapon = getWeaponDefinition(equippedWeaponId);
  const weaponIcon = weapon ? WEAPON_ICON_MAP[weapon.icon] : null;
  const weaponClassColor = weapon ? WEAPON_CLASS_COLORS[weapon.weaponClass] : GameColors.textMuted;

  const allTargetIndices = targetIndices;
  const threshold = levelConfig?.threshold ?? 0;

  const loadoutStats: { label: string; value: string; color: string }[] = [];
  if (weapon) {
    if (weapon.stats.scoreMultiplier !== 1.0) {
      loadoutStats.push({ label: 'Weapon Mult', value: `${weapon.stats.scoreMultiplier}x`, color: '#FF4466' });
    }
    if (weapon.stats.swayMultiplier !== 1.0) {
      loadoutStats.push({ label: 'Sway', value: `${Math.round(weapon.stats.swayMultiplier * 100)}%`, color: '#AA66FF' });
    }
    if (weapon.stats.maxZoom !== 2) {
      loadoutStats.push({ label: 'Zoom', value: `${weapon.stats.maxZoom}x`, color: '#AA66FF' });
    }
    if (weapon.stats.breathDurationMod > 0) {
      loadoutStats.push({ label: 'Breath', value: `+${weapon.stats.breathDurationMod}s`, color: '#44AAFF' });
    }
  }
  for (const item of permanentItems) {
    const tags = getItemStatTags(item.effect);
    for (const tag of tags) {
      loadoutStats.push({ label: `${item.name}`, value: tag.value, color: tag.type === 'mult' ? '#FF4466' : tag.type === 'add' ? '#44AAFF' : '#AA66FF' });
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: GameColors.background }} contentContainerStyle={[styles.container, { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 }]}>
      <View style={styles.bountyHeader}>
        <Text style={styles.headerLabel}>BOUNTY</Text>
        <Text style={styles.bountyCount}>{currentBountyIndex + 1} / {totalBounties}</Text>
      </View>
      <Text style={styles.levelLabel}>LEVEL {currentLevel}</Text>

      <Text style={styles.targetCountLabel}>{allTargetIndices.length} TARGETS</Text>
      {allTargetIndices.map((tIdx, i) => {
        const tName = TARGET_NAMES[tIdx] ?? 'Unknown';
        const tDescriptors = TARGET_DESCRIPTORS[tIdx] ?? [];
        const tPortrait = getTargetAsset(tIdx);
        return (
          <View key={`target-${tIdx}-${i}`} style={styles.dossierCard}>
            <View style={styles.portraitSection}>
              {tPortrait && (
                <View style={styles.portraitClip}>
                  <Image
                    source={tPortrait as any}
                    style={styles.portrait}
                    resizeMode="cover"
                  />
                </View>
              )}
            </View>
            <View style={styles.infoSection}>
              <Text style={styles.targetLabel}>TARGET {i + 1}</Text>
              <Text style={styles.targetName}>{tName}</Text>
              <View style={styles.divider} />
              <Text style={styles.descriptorLabel}>IDENTIFYING FEATURES</Text>
              {tDescriptors.map((desc, j) => (
                <View key={j} style={styles.descriptorRow}>
                  <Text style={styles.bullet}>{'>'}</Text>
                  <Text style={styles.descriptorText}>{desc}</Text>
                </View>
              ))}
            </View>
          </View>
        );
      })}

      {weapon && (
        <View style={styles.weaponRow}>
          {weaponIcon && (
            <Image source={weaponIcon} style={styles.weaponIcon} resizeMode="contain" />
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.weaponName}>{weapon.name}</Text>
            <Text style={[styles.weaponClass, { color: weaponClassColor }]}>{weapon.weaponClass.toUpperCase()} — TIER {weapon.tier}</Text>
          </View>
          <Text style={styles.weaponScoreMult}>{weapon.stats.scoreMultiplier}x</Text>
        </View>
      )}

      {loadoutStats.length > 0 && (
        <View style={styles.loadoutStatsPanel}>
          <Text style={styles.loadoutStatsTitle}>LOADOUT MODIFIERS</Text>
          <View style={styles.loadoutStatsGrid}>
            {loadoutStats.map((stat, i) => (
              <View key={i} style={[styles.loadoutStatChip, { borderColor: stat.color + '44' }]}>
                <Text style={[styles.loadoutStatValue, { color: stat.color }]}>{stat.value}</Text>
                <Text style={styles.loadoutStatLabel} numberOfLines={1}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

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

      {consumables.length > 0 && (
        <View style={styles.consumableSection}>
          <Text style={styles.consumableSectionLabel}>CONSUMABLES — TAP TO ACTIVATE</Text>
          <View style={styles.consumableRow}>
            {consumables.map((item, idx) => {
              const isActive = activeConsumableIds.includes(item.id);
              const iconSrc = ITEM_ICON_MAP[item.icon];
              return (
                <TouchableOpacity
                  key={`${item.id}-${idx}`}
                  style={[styles.consumableCard, isActive && styles.consumableCardActive]}
                  onPress={() => !isActive && useConsumable(item.id)}
                  activeOpacity={0.7}
                  disabled={isActive}
                >
                  {iconSrc && (
                    <Image source={iconSrc} style={styles.consumableIcon} resizeMode="contain" />
                  )}
                  <Text style={[styles.consumableCardName, isActive && styles.consumableCardNameActive]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {isActive && (
                    <Text style={styles.consumableActiveLabel}>ACTIVE</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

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
        <Ionicons name="locate-outline" size={20} color="#FFFFFF" />
        <Text style={styles.acceptText}>BEGIN HUNT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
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
    marginBottom: 12,
  },
  targetCountLabel: {
    color: GameColors.accentRed,
    fontSize: 16,
    fontWeight: '800' as const,
    letterSpacing: 3,
    marginBottom: 12,
  },
  dossierCard: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 14,
    width: '100%',
    maxWidth: 400,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  portraitSection: {
    width: 72,
    height: 72,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  portraitClip: {
    width: 60,
    height: 60,
    overflow: 'hidden',
  },
  portrait: {
    width: 300,
    height: 240,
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
  weaponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 10,
    width: '100%',
    maxWidth: 400,
    marginBottom: 16,
  },
  weaponIcon: {
    width: 48,
    height: 28,
  },
  weaponName: {
    color: GameColors.textPrimary,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  weaponClass: {
    color: GameColors.textMuted,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '600' as const,
  },
  weaponScoreMult: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#FF4466',
  },
  loadoutStatsPanel: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
    padding: 10,
    marginBottom: 16,
  },
  loadoutStatsTitle: {
    color: GameColors.textMuted,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '700' as const,
    marginBottom: 8,
    textAlign: 'center',
  },
  loadoutStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  loadoutStatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  loadoutStatValue: {
    fontSize: 12,
    fontWeight: '800' as const,
  },
  loadoutStatLabel: {
    fontSize: 9,
    color: GameColors.textMuted,
    fontWeight: '600' as const,
    maxWidth: 80,
  },
  consumableSection: {
    width: '100%',
    maxWidth: 400,
    marginBottom: 16,
  },
  consumableSectionLabel: {
    color: GameColors.textMuted,
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: 'center',
  },
  consumableRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  consumableCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(68, 255, 136, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(68, 255, 136, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
    minWidth: 80,
  },
  consumableCardActive: {
    backgroundColor: 'rgba(68, 255, 136, 0.15)',
    borderColor: 'rgba(68, 255, 136, 0.5)',
  },
  consumableIcon: {
    width: 24,
    height: 24,
  },
  consumableCardName: {
    color: GameColors.textSecondary,
    fontSize: 10,
    fontWeight: '600' as const,
    maxWidth: 70,
    textAlign: 'center',
  },
  consumableCardNameActive: {
    color: '#44FF88',
  },
  consumableActiveLabel: {
    color: '#44FF88',
    fontSize: 8,
    fontWeight: '800' as const,
    letterSpacing: 1,
  },
});
