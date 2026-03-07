import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useGameState } from '@/contexts/GameStateContext';
import { getOwnedPermanentItems } from '@/engine/itemSystem';
import { GameColors } from '@/constants/colors';

const ITEM_ICON_MAP: Record<string, any> = {
  'item-hollow-points': require('@/assets/game/ui/icons/item-hollow-points.png'),
  'item-blood-money': require('@/assets/game/ui/icons/item-blood-money.png'),
  'item-the-vulture': require('@/assets/game/ui/icons/item-the-vulture.png'),
  'item-double-tap': require('@/assets/game/ui/icons/item-double-tap.png'),
  'item-adrenaline-rush': require('@/assets/game/ui/icons/item-adrenaline-rush.png'),
  'item-perfectionist': require('@/assets/game/ui/icons/item-perfectionist.png'),
  'item-extended-mag': require('@/assets/game/ui/icons/item-extended-mag.png'),
  'item-extra-contracts': require('@/assets/game/ui/icons/item-extra-contracts.png'),
  'item-bulk-order': require('@/assets/game/ui/icons/item-bulk-order.png'),
  'item-second-wind': require('@/assets/game/ui/icons/item-second-wind.png'),
  'item-steady-hands': require('@/assets/game/ui/icons/item-steady-hands.png'),
  'item-iron-lungs': require('@/assets/game/ui/icons/item-iron-lungs.png'),
  'item-eagle-eye': require('@/assets/game/ui/icons/item-eagle-eye.png'),
  'item-quick-draw': require('@/assets/game/ui/icons/item-quick-draw.png'),
  'item-offshore-account': require('@/assets/game/ui/icons/item-offshore-account.png'),
  'item-speed-demon': require('@/assets/game/ui/icons/item-speed-demon.png'),
  'item-headhunter': require('@/assets/game/ui/icons/item-headhunter.png'),
  'item-streak-bonus': require('@/assets/game/ui/icons/item-streak-bonus.png'),
  'item-ammo-crate': require('@/assets/game/ui/icons/item-ammo-crate.png'),
  'item-intel-package': require('@/assets/game/ui/icons/item-intel-package.png'),
  'item-time-freeze': require('@/assets/game/ui/icons/item-time-freeze.png'),
  'item-score-boost': require('@/assets/game/ui/icons/item-score-boost.png'),
  'item-reroll': require('@/assets/game/ui/icons/item-reroll.png'),
};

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
  } = useGameState();

  const threshold = levelConfig?.threshold ?? 0;
  const difficultyLabel = levelConfig?.difficultyLabel ?? '';

  return (
    <View style={styles.container}>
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

      <ThresholdBar score={levelScore} threshold={threshold} />

      <ActiveItems ownedItems={ownedItems} />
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
    fontSize: 13,
    fontWeight: '800' as const,
    letterSpacing: 1,
  },
  difficultyText: {
    color: GameColors.textMuted,
    fontSize: 9,
    fontWeight: '600' as const,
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
    fontSize: 13,
    fontWeight: '700' as const,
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
    fontSize: 12,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums'] as any,
  },
  thresholdTarget: {
    color: GameColors.textMuted,
    fontSize: 10,
    fontWeight: '600' as const,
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
});
