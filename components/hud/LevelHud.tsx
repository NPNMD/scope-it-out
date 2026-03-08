import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useGameState } from '@/contexts/GameStateContext';
import { getOwnedPermanentItems } from '@/engine/itemSystem';
import { getWeaponDefinition } from '@/engine/weaponSystem';
import { getTargetAsset, TARGET_NAMES } from '@/engine/assetRegistry';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';

function BulletIndicator({ total, remaining }: { total: number; remaining: number }) {
  const bullets = [];
  for (let i = 0; i < total; i++) {
    const spent = i >= remaining;
    bullets.push(
      <View key={i} style={[styles.bullet, spent && styles.bulletSpent]}>
        <View style={[styles.bulletInner, spent && styles.bulletInnerSpent]} />
      </View>
    );
  }
  return <View style={styles.bulletRow}>{bullets}</View>;
}

function ThresholdBar({ score, threshold }: { score: number; threshold: number }) {
  const ratio = Math.min(1, score / threshold);
  const percent = Math.round(ratio * 100);
  const barColor = ratio >= 1 ? GameColors.cashGreen : ratio >= 0.6 ? GameColors.accentGold : GameColors.accentRed;

  return (
    <View style={styles.thresholdContainer}>
      <View style={styles.thresholdLabels}>
        <Text style={styles.thresholdScore}>${score.toLocaleString()}</Text>
        <Text style={styles.thresholdTarget}>/ ${threshold.toLocaleString()}</Text>
      </View>
      <View style={styles.thresholdTrack}>
        <View style={[styles.thresholdFill, { width: `${percent}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

function ActiveItems({ ownedItems }: { ownedItems: any[] }) {
  const permanentItems = getOwnedPermanentItems(ownedItems);
  if (permanentItems.length === 0) return null;

  return (
    <View style={styles.itemsRow}>
      {permanentItems.map((item, idx) => {
        const iconSource = ITEM_ICON_MAP[item.icon];
        return (
          <View key={idx} style={styles.itemIcon}>
            {iconSource ? (
              <Image source={iconSource} style={styles.itemImage} resizeMode="contain" />
            ) : (
              <MaterialCommunityIcons name="diamond-stone" size={14} color={GameColors.accentGold} />
            )}
          </View>
        );
      })}
    </View>
  );
}

function WeaponBadge({ weaponId }: { weaponId: string }) {
  const weapon = getWeaponDefinition(weaponId);
  if (!weapon) return null;
  const iconSource = WEAPON_ICON_MAP[weapon.icon];

  return (
    <View style={styles.weaponBadge}>
      {iconSource ? (
        <Image source={iconSource} style={styles.weaponBadgeIcon} resizeMode="contain" />
      ) : (
        <MaterialCommunityIcons name="pistol" size={12} color={GameColors.textMuted} />
      )}
      <Text style={styles.weaponBadgeName} numberOfLines={1}>{weapon.name}</Text>
    </View>
  );
}

function RunningScore({ score }: { score: number }) {
  return (
    <View style={styles.runningScoreRow}>
      <MaterialCommunityIcons name="cash-multiple" size={14} color={GameColors.cashGreen} />
      <Text style={styles.runningScoreValue}>${score.toLocaleString()}</Text>
    </View>
  );
}

function TargetPortraitRow({ targetIndices, killedTargetIndices }: { targetIndices: number[]; killedTargetIndices: number[] }) {
  return (
    <View style={styles.targetPortraitRow}>
      {targetIndices.map((tIdx, i) => {
        const isKilled = killedTargetIndices.includes(tIdx);
        const portrait = getTargetAsset(tIdx);
        const name = TARGET_NAMES[tIdx] ?? '???';
        return (
          <View key={`${tIdx}-${i}`} style={[styles.targetPortrait, isKilled && styles.targetPortraitKilled]}>
            {portrait ? (
              <View style={styles.targetPortraitClip}>
                <Image source={portrait as any} style={styles.targetPortraitImage} resizeMode="contain" />
              </View>
            ) : (
              <View style={styles.targetPortraitClip}>
                <Ionicons name="person" size={16} color={GameColors.textMuted} />
              </View>
            )}
            {isKilled && (
              <View style={styles.targetKilledOverlay}>
                <Text style={styles.targetKilledX}>✕</Text>
              </View>
            )}
            <Text style={[styles.targetPortraitName, isKilled && styles.targetPortraitNameKilled]} numberOfLines={1}>
              {name.replace('The ', '')}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function LevelHud() {
  const {
    currentLevel,
    currentBountyIndex,
    totalBounties,
    bulletsRemaining,
    effectiveBulletsPerBounty,
    levelScore,
    levelConfig,
    isEndless,
    ownedItems,
    equippedWeaponId,
    targetsKilledInBounty,
    targetsPerBounty,
    targetIndices,
    killedTargetIndices,
  } = useGameState();

  const threshold = levelConfig?.threshold ?? 0;
  const difficultyLabel = levelConfig?.difficultyLabel ?? '';

  return (
    <View style={styles.container}>
      <ActiveItems ownedItems={ownedItems} />

      <View style={styles.topRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>
            {isEndless ? 'E' : 'LV'}{currentLevel}
          </Text>
          {difficultyLabel ? (
            <Text style={styles.difficultyText}>{difficultyLabel}</Text>
          ) : null}
        </View>

        <View style={styles.bountyInfo}>
          <Ionicons name="skull-outline" size={14} color={GameColors.accentRed} />
          <Text style={styles.bountyText}>
            {currentBountyIndex + 1}/{totalBounties}
          </Text>
        </View>

        <BulletIndicator total={effectiveBulletsPerBounty} remaining={bulletsRemaining} />

      </View>

      <TargetPortraitRow targetIndices={targetIndices} killedTargetIndices={killedTargetIndices} />

      <View style={styles.middleRow}>
        <WeaponBadge weaponId={equippedWeaponId} />
        <RunningScore score={levelScore} />
      </View>

      <ThresholdBar score={levelScore} threshold={threshold} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(10, 10, 20, 0.75)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(60, 60, 90, 0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    minWidth: 180,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelText: {
    color: GameColors.accentGold,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    letterSpacing: 1,
  },
  difficultyText: {
    color: GameColors.textMuted,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  bountyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bountyText: {
    color: GameColors.textPrimary,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bullet: {
    width: 8,
    height: 16,
    borderRadius: 3,
    backgroundColor: GameColors.accentGold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bulletSpent: {
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
  },
  bulletInner: {
    width: 4,
    height: 10,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 215, 0, 0.6)',
  },
  bulletInnerSpent: {
    backgroundColor: 'rgba(80, 80, 80, 0.3)',
  },
  thresholdContainer: {
    gap: 3,
  },
  thresholdLabels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  thresholdScore: {
    color: GameColors.cashGreen,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  thresholdTarget: {
    color: GameColors.textMuted,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  thresholdTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  thresholdFill: {
    height: '100%',
    borderRadius: 2,
  },
  itemsRow: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  itemIcon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemImage: {
    width: 14,
    height: 14,
  },
  weaponBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  weaponBadgeIcon: {
    width: 28,
    height: 16,
  },
  weaponBadgeName: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    maxWidth: 100,
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  runningScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  runningScoreValue: {
    color: GameColors.cashGreen,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
    letterSpacing: 0.5,
  },
  targetPortraitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  targetPortrait: {
    alignItems: 'center',
    gap: 2,
  },
  targetPortraitKilled: {
    opacity: 0.5,
  },
  targetPortraitClip: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: GameColors.accentRed,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetPortraitImage: {
    width: 28,
    height: 28,
    marginLeft: 0,
    marginTop: 0,
  },
  targetKilledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetKilledX: {
    color: GameColors.accentRed,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    lineHeight: 20,
  },
  targetPortraitName: {
    color: GameColors.textSecondary,
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    maxWidth: 36,
    textAlign: 'center' as const,
  },
  targetPortraitNameKilled: {
    textDecorationLine: 'line-through' as const,
    color: GameColors.textMuted,
  },
});
