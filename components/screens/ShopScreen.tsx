import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';
import { useGameState } from '@/contexts/GameStateContext';
import {
  ItemDefinition,
  OwnedItem,
  generateShopOfferings,
  getItemDefinition,
  getOwnedPermanentItems,
  getOwnedConsumables,
  getSellPrice,
  getItemStatTags,
  MAX_PERMANENT_SLOTS,
  MAX_CONSUMABLE_SLOTS,
  canAddPermanentItem,
  canAddConsumable,
} from '@/engine/itemSystem';
import type { StatTag } from '@/engine/itemSystem';
import {
  WeaponDefinition,
  generateWeaponOfferings,
  getWeaponDefinition,
  getWeaponUpgradeComparison,
  WEAPON_CLASS_COLORS,
  WEAPON_CLASS_LABELS,
} from '@/engine/weaponSystem';
import { calculateScoringPower } from '@/engine/scoreCalculator';
import { getLevelConfig, getNextLevel, getEffectiveBountyCount } from '@/engine/levelManager';
import {
  WeaponModDefinition,
  IntelCardDefinition,
  ContractModifierDefinition,
  DossierDefinition,
  GunsmithCardDefinition,
  generateModOfferings,
  generateIntelOfferings,
  generateContractOfferings,
  generateDossierOffering,
  generateGunsmithOfferings,
  getModDefinition,
  getModSellPrice,
  MAX_WEAPON_MOD_SLOTS,
  CARD_TYPE_COLORS,
  RARITY_COLORS,
} from '@/engine/cardSystem';
import { getWeaponPartsForWeapon, WEAPON_PART_CONFIGS, WEAPON_PART_TYPES } from '@/engine/weaponParts';
import { CARD_ICON_MAP } from '@/constants/iconMap';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CARD_WIDTH = Math.min((SCREEN_W - 64) / 2, 170);

const ICON_MAP = ITEM_ICON_MAP;

const CATEGORY_COLORS: Record<string, string> = {
  multiplier: '#FF4466',
  resource: '#44AAFF',
  scope: '#AA66FF',
  score: '#FFD700',
  consumable: '#44FF88',
};

const CATEGORY_LABELS: Record<string, string> = {
  multiplier: 'MULT',
  resource: 'RESOURCE',
  scope: 'SCOPE',
  score: 'SCORE',
  consumable: 'CONSUMABLE',
};

const STAT_TYPE_COLORS: Record<string, string> = {
  mult: '#FF4466',
  add: '#44AAFF',
  base: '#AA66FF',
  special: '#FFD700',
};

function ShopItemCard({
  item,
  canAfford,
  canEquip,
  onBuy,
  index,
}: {
  item: ItemDefinition;
  canAfford: boolean;
  canEquip: boolean;
  onBuy: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);
  const catColor = CATEGORY_COLORS[item.category] ?? GameColors.textMuted;
  const isDisabled = !canAfford || !canEquip;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (isDisabled) return;
    scale.value = withSequence(
      withSpring(0.92, { damping: 15 }),
      withSpring(1, { damping: 10 })
    );
    onBuy();
  }, [isDisabled, onBuy, scale]);

  const iconSource = ICON_MAP[item.icon];
  const statTags = getItemStatTags(item.effect);

  return (
    <Animated.View
      entering={FadeInDown.delay(100 + index * 80).duration(400)}
      style={[styles.cardOuter]}
    >
      <Animated.View style={[styles.card, animStyle, isDisabled && styles.cardDisabled]}>
        <View style={[styles.cardCategoryBar, { backgroundColor: catColor }]}>
          <Text style={styles.cardCategoryText}>
            {CATEGORY_LABELS[item.category] ?? item.category.toUpperCase()}
          </Text>
          {item.duration === 'consumable' && (
            <Text style={styles.cardDurationTag}>1x</Text>
          )}
        </View>

        <View style={styles.cardBody}>
          {iconSource ? (
            <Image source={iconSource} style={styles.cardIcon} resizeMode="contain" />
          ) : (
            <View style={[styles.cardIconPlaceholder, { borderColor: catColor }]}>
              <MaterialCommunityIcons name="package-variant" size={24} color={catColor} />
            </View>
          )}

          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

          {statTags.length > 0 && (
            <View style={styles.statTagsRow}>
              {statTags.map((tag, i) => {
                const tagColor = STAT_TYPE_COLORS[tag.type] ?? GameColors.textMuted;
                return (
                  <View key={i} style={[styles.statTag, { borderColor: tagColor }]}>
                    <Text style={[styles.statTagValue, { color: tagColor }]}>{tag.value}</Text>
                    <Text style={[styles.statTagLabel, { color: tagColor }]}>{tag.label}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.buyButton,
            isDisabled ? styles.buyButtonDisabled : { backgroundColor: catColor },
          ]}
          onPress={handlePress}
          activeOpacity={0.7}
          disabled={isDisabled}
          testID={`shop-buy-${item.id}`}
        >
          <MaterialCommunityIcons
            name="cash"
            size={14}
            color={isDisabled ? GameColors.textMuted : '#000'}
          />
          <Text style={[styles.buyButtonText, isDisabled && styles.buyButtonTextDisabled]}>
            ${item.cost.toLocaleString()}
          </Text>
        </TouchableOpacity>

        {!canEquip && canAfford && (
          <Text style={styles.slotFullText}>SLOTS FULL</Text>
        )}
      </Animated.View>
    </Animated.View>
  );
}

function OwnedItemBadge({
  item,
  onSell,
}: {
  item: ItemDefinition;
  onSell: () => void;
}) {
  const catColor = CATEGORY_COLORS[item.category] ?? GameColors.textMuted;
  const iconSource = ICON_MAP[item.icon];
  const statTags = getItemStatTags(item.effect);
  const primaryStat = statTags[0];

  return (
    <TouchableOpacity
      style={[styles.ownedBadge, { borderColor: catColor }]}
      onLongPress={onSell}
      activeOpacity={0.7}
    >
      {iconSource ? (
        <Image source={iconSource} style={styles.ownedBadgeIcon} resizeMode="contain" />
      ) : (
        <MaterialCommunityIcons name="package-variant" size={16} color={catColor} />
      )}
      <View>
        <Text style={styles.ownedBadgeName} numberOfLines={1}>{item.name}</Text>
        {primaryStat && (
          <Text style={[styles.ownedBadgeStat, { color: STAT_TYPE_COLORS[primaryStat.type] ?? GameColors.textMuted }]} numberOfLines={1}>
            {primaryStat.value} {primaryStat.label}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

function WeaponCard({
  weapon,
  currentWeaponId,
  canAfford,
  onBuy,
  index,
}: {
  weapon: WeaponDefinition;
  currentWeaponId: string;
  canAfford: boolean;
  onBuy: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);
  const classColor = WEAPON_CLASS_COLORS[weapon.weaponClass] ?? GameColors.textMuted;
  const comparison = getWeaponUpgradeComparison(currentWeaponId, weapon.id);
  const iconSource = WEAPON_ICON_MAP[weapon.icon];

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (!canAfford) return;
    scale.value = withSequence(
      withSpring(0.92, { damping: 15 }),
      withSpring(1, { damping: 10 })
    );
    onBuy();
  }, [canAfford, onBuy, scale]);

  return (
    <Animated.View
      entering={FadeInDown.delay(100 + index * 80).duration(400)}
      style={[styles.weaponCardOuter]}
    >
      <Animated.View style={[styles.weaponCard, animStyle, !canAfford && styles.cardDisabled]}>
        <View style={[styles.cardCategoryBar, { backgroundColor: classColor }]}>
          <Text style={styles.cardCategoryText}>
            {WEAPON_CLASS_LABELS[weapon.weaponClass]}
          </Text>
          <Text style={styles.cardDurationTag}>TIER {weapon.tier}</Text>
        </View>

        <View style={styles.weaponCardBody}>
          {iconSource ? (
            <Image source={iconSource} style={styles.weaponCardIcon} resizeMode="contain" />
          ) : (
            <View style={[styles.cardIconPlaceholder, { borderColor: classColor }]}>
              <MaterialCommunityIcons name="pistol" size={24} color={classColor} />
            </View>
          )}

          <Text style={styles.cardName} numberOfLines={1}>{weapon.name}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{weapon.description}</Text>

          <View style={styles.weaponStatsColumn}>
            {comparison.map((c) => (
              <View key={c.stat} style={styles.weaponStatRow}>
                <Text style={styles.weaponStatLabel}>{c.stat}</Text>
                <Text style={[
                  styles.weaponStatValue,
                  { color: c.better ? GameColors.cashGreen : c.candidate === c.current ? GameColors.textMuted : GameColors.accentRed },
                ]}>
                  {c.candidate}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.buyButton,
            !canAfford ? styles.buyButtonDisabled : { backgroundColor: classColor },
          ]}
          onPress={handlePress}
          activeOpacity={0.7}
          disabled={!canAfford}
          testID={`shop-buy-weapon-${weapon.id}`}
        >
          <MaterialCommunityIcons
            name="cash"
            size={14}
            color={!canAfford ? GameColors.textMuted : '#000'}
          />
          <Text style={[styles.buyButtonText, !canAfford && styles.buyButtonTextDisabled]}>
            ${weapon.cost.toLocaleString()}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

function ScoringPowerPanel({ ownedItems, currentLevel }: { ownedItems: OwnedItem[]; currentLevel: number }) {
  const nextLevel = getNextLevel(currentLevel);
  const nextConfig = getLevelConfig(nextLevel);
  const effectiveBounties = getEffectiveBountyCount(nextConfig, ownedItems);
  const power = calculateScoringPower(
    nextConfig.baseCashPerBounty,
    effectiveBounties,
    ownedItems,
    nextConfig.crowdDensity
  );

  const totalEffectiveBase = power.adjustedBaseCash + power.flatCashBonus;
  const totalMult = 1 + power.passiveMult;
  const canReachThreshold = power.estimatedLevelScore >= nextConfig.threshold;

  const itemMultSources = power.multSources.filter(s => s.type === 'flat' || s.type === 'conditional');
  const baseModSources = power.multSources.filter(s => s.type === 'base');

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(400)} style={spStyles.container}>
      <View style={spStyles.header}>
        <MaterialCommunityIcons name="chart-line-variant" size={16} color={GameColors.accentGold} />
        <Text style={spStyles.headerText}>SCORING POWER</Text>
        <Text style={spStyles.levelLabel}>LV {nextLevel}</Text>
      </View>

      <View style={spStyles.equationRow}>
        <View style={spStyles.baseChip}>
          <Text style={spStyles.chipLabel}>BASE</Text>
          <Text style={spStyles.baseValue}>${totalEffectiveBase.toLocaleString()}</Text>
        </View>

        <View style={spStyles.operatorChip}>
          <Text style={spStyles.operatorText}>×</Text>
        </View>

        <View style={spStyles.multChip}>
          <Text style={[spStyles.chipLabel, { color: '#FF4466' }]}>MULT</Text>
          <Text style={spStyles.multValue}>{totalMult.toFixed(1)}</Text>
        </View>

        <View style={spStyles.operatorChip}>
          <Text style={spStyles.operatorText}>=</Text>
        </View>

        <View style={spStyles.totalChip}>
          <Text style={[spStyles.chipLabel, { color: GameColors.cashGreen }]}>/ BOUNTY</Text>
          <Text style={spStyles.totalValue}>${power.estimatedBountyScore.toLocaleString()}</Text>
        </View>
      </View>

      {(itemMultSources.length > 0 || baseModSources.length > 0) && (
        <View style={spStyles.sourcesRow}>
          {baseModSources.map((s, i) => (
            <View key={`b-${i}`} style={[spStyles.sourceTag, { borderColor: '#AA66FF' }]}>
              <Text style={[spStyles.sourceValue, { color: '#AA66FF' }]}>{s.value}</Text>
              <Text style={[spStyles.sourceName, { color: '#AA66FF' }]}>{s.name}</Text>
            </View>
          ))}
          {itemMultSources.map((s, i) => (
            <View key={`m-${i}`} style={[spStyles.sourceTag, { borderColor: '#FF4466' }]}>
              <Text style={[spStyles.sourceValue, { color: '#FF4466' }]}>{s.value}</Text>
              <Text style={[spStyles.sourceName, { color: '#FF4466' }]}>{s.name}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={spStyles.thresholdRow}>
        <View style={spStyles.thresholdInfo}>
          <Text style={spStyles.thresholdLabel}>NEXT THRESHOLD</Text>
          <Text style={spStyles.thresholdValue}>${nextConfig.threshold.toLocaleString()}</Text>
        </View>
        <View style={spStyles.estimateInfo}>
          <Text style={spStyles.thresholdLabel}>EST. POTENTIAL</Text>
          <Text style={[spStyles.estimateValue, { color: canReachThreshold ? GameColors.cashGreen : GameColors.accentRed }]}>
            ${power.estimatedLevelScore.toLocaleString()}
          </Text>
        </View>
        <View style={[spStyles.statusBadge, { backgroundColor: canReachThreshold ? 'rgba(0,255,136,0.15)' : 'rgba(255,34,68,0.15)' }]}>
          <Ionicons
            name={canReachThreshold ? 'checkmark-circle' : 'warning'}
            size={14}
            color={canReachThreshold ? GameColors.cashGreen : GameColors.accentRed}
          />
        </View>
      </View>

      <View style={spStyles.bountyCountRow}>
        <Text style={spStyles.bountyCountText}>{effectiveBounties} bounties × ${power.estimatedBountyScore.toLocaleString()}</Text>
      </View>
    </Animated.View>
  );
}

const spStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(26, 26, 46, 0.9)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    padding: 14,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    letterSpacing: 2,
    flex: 1,
  },
  levelLabel: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
  equationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  baseChip: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(30, 30, 60, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(100, 100, 180, 0.4)',
  },
  multChip: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(60, 15, 15, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 68, 68, 0.5)',
  },
  totalChip: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 40, 20, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 255, 136, 0.4)',
  },
  operatorChip: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  operatorText: {
    color: '#FF4466',
    fontSize: 9,
    fontFamily: PIXEL_FONT,
  },
  chipLabel: {
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 1,
  },
  baseValue: {
    fontSize: 11,
    fontFamily: PIXEL_FONT,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums' as const],
  },
  multValue: {
    fontSize: 11,
    fontFamily: PIXEL_FONT,
    color: '#FF4466',
    fontVariant: ['tabular-nums' as const],
  },
  totalValue: {
    fontSize: 11,
    fontFamily: PIXEL_FONT,
    color: GameColors.cashGreen,
    fontVariant: ['tabular-nums' as const],
  },
  sourcesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 10,
  },
  sourceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  sourceValue: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
  },
  sourceName: {
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    opacity: 0.7,
  },
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  thresholdInfo: {
    flex: 1,
  },
  estimateInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  thresholdLabel: {
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
    marginBottom: 2,
  },
  thresholdValue: {
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentRed,
    fontVariant: ['tabular-nums' as const],
  },
  estimateValue: {
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  statusBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bountyCountRow: {
    alignItems: 'center',
    marginTop: 6,
  },
  bountyCountText: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
});

const gsOverviewStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(46, 204, 113, 0.06)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.15)',
    padding: 12,
    marginBottom: 12,
    gap: 6,
  },
  partRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partName: {
    width: 50,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
  barTrack: {
    flexDirection: 'row',
    gap: 2,
    flex: 1,
  },
  barSeg: {
    flex: 1,
    height: 6,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  barSegFilled: {
    backgroundColor: '#2ECC71',
  },
  lvlText: {
    width: 28,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    textAlign: 'right',
  },
});

function ModCard({
  mod,
  canAfford,
  canEquip,
  onBuy,
  index,
}: {
  mod: WeaponModDefinition;
  canAfford: boolean;
  canEquip: boolean;
  onBuy: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);
  const isDisabled = !canAfford || !canEquip;
  const iconSource = CARD_ICON_MAP[mod.icon];
  const rarityColor = RARITY_COLORS[mod.rarity] ?? GameColors.textMuted;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (isDisabled) return;
    scale.value = withSequence(withSpring(0.92, { damping: 15 }), withSpring(1, { damping: 10 }));
    onBuy();
  }, [isDisabled, onBuy, scale]);

  const effectDesc = [];
  if (mod.effect.xMult) effectDesc.push(`x${mod.effect.xMult} MULT`);
  if (mod.effect.flatMult) effectDesc.push(`+${mod.effect.flatMult}x MULT`);
  if (mod.effect.conditionalMult) effectDesc.push(`+${mod.effect.conditionalMult.value}x ${mod.effect.conditionalMult.condition}`);
  if (mod.effect.noCollateralDouble) effectDesc.push('2x No Collateral');
  if (mod.effect.swayReduction) effectDesc.push(`-${Math.round(mod.effect.swayReduction * 100)}% sway`);
  if (mod.effect.swayIncrease) effectDesc.push(`+${Math.round(mod.effect.swayIncrease * 100)}% sway`);
  if (mod.effect.maxZoomBonus) effectDesc.push(`+${mod.effect.maxZoomBonus} zoom`);
  if (mod.effect.targetHighlight) effectDesc.push(`${mod.effect.targetHighlight}s highlight`);
  if (mod.effect.levelScaling) effectDesc.push(`+${mod.effect.levelScaling}x/lvl`);
  if (mod.effect.modSynergy) effectDesc.push(`+${mod.effect.modSynergy}x/mod`);
  if (mod.effect.crowdScaling) effectDesc.push(`+${mod.effect.crowdScaling}x/crowd%`);
  if (mod.effect.baseCashBonus) effectDesc.push(`+$${mod.effect.baseCashBonus}`);

  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 80).duration(400)} style={styles.cardOuter}>
      <Animated.View style={[styles.card, animStyle, isDisabled && styles.cardDisabled]}>
        <View style={[styles.cardCategoryBar, { backgroundColor: CARD_TYPE_COLORS.weaponMod }]}>
          <Text style={styles.cardCategoryText}>WEAPON MOD</Text>
          <Text style={[styles.cardDurationTag, { color: rarityColor }]}>{mod.rarity.toUpperCase()}</Text>
        </View>
        <View style={styles.cardBody}>
          {iconSource ? (
            <Image source={iconSource} style={styles.cardIcon} resizeMode="contain" />
          ) : (
            <View style={[styles.cardIconPlaceholder, { borderColor: CARD_TYPE_COLORS.weaponMod }]}>
              <MaterialCommunityIcons name="wrench" size={24} color={CARD_TYPE_COLORS.weaponMod} />
            </View>
          )}
          <Text style={styles.cardName} numberOfLines={1}>{mod.name}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{mod.description}</Text>
          {effectDesc.length > 0 && (
            <View style={styles.statTagsRow}>
              {effectDesc.map((e, i) => (
                <View key={i} style={[styles.statTag, { borderColor: CARD_TYPE_COLORS.weaponMod }]}>
                  <Text style={[styles.statTagValue, { color: CARD_TYPE_COLORS.weaponMod }]}>{e}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[styles.buyButton, isDisabled ? styles.buyButtonDisabled : { backgroundColor: CARD_TYPE_COLORS.weaponMod }]}
          onPress={handlePress}
          activeOpacity={0.7}
          disabled={isDisabled}
        >
          <MaterialCommunityIcons name="cash" size={14} color={isDisabled ? GameColors.textMuted : '#000'} />
          <Text style={[styles.buyButtonText, isDisabled && styles.buyButtonTextDisabled]}>${mod.cost.toLocaleString()}</Text>
        </TouchableOpacity>
        {!canEquip && canAfford && <Text style={styles.slotFullText}>MOD SLOTS FULL</Text>}
      </Animated.View>
    </Animated.View>
  );
}

function GenericCardShop({
  name,
  description,
  icon,
  cost,
  cardType,
  effectLabel,
  canAfford,
  onBuy,
  index,
}: {
  name: string;
  description: string;
  icon: string;
  cost: number;
  cardType: 'intel' | 'contract' | 'dossier' | 'gunsmith';
  effectLabel: string;
  canAfford: boolean;
  onBuy: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);
  const iconSource = CARD_ICON_MAP[icon];
  const color = CARD_TYPE_COLORS[cardType];

  const typeLabels: Record<string, string> = { intel: 'INTEL', contract: 'CONTRACT', dossier: 'DOSSIER', gunsmith: 'GUNSMITH' };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (!canAfford) return;
    scale.value = withSequence(withSpring(0.92, { damping: 15 }), withSpring(1, { damping: 10 }));
    onBuy();
  }, [canAfford, onBuy, scale]);

  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 80).duration(400)} style={styles.cardOuter}>
      <Animated.View style={[styles.card, animStyle, !canAfford && styles.cardDisabled, cardType === 'dossier' && { borderColor: CARD_TYPE_COLORS.dossier, borderWidth: 1.5 }]}>
        <View style={[styles.cardCategoryBar, { backgroundColor: color }]}>
          <Text style={styles.cardCategoryText}>{typeLabels[cardType]}</Text>
          {cardType === 'dossier' && <Text style={styles.cardDurationTag}>RARE</Text>}
          {cardType === 'contract' && <Text style={styles.cardDurationTag}>1x USE</Text>}
          {cardType === 'gunsmith' && <Text style={styles.cardDurationTag}>CRAFT</Text>}
        </View>
        <View style={styles.cardBody}>
          {iconSource ? (
            <Image source={iconSource} style={styles.cardIcon} resizeMode="contain" />
          ) : (
            <View style={[styles.cardIconPlaceholder, { borderColor: color }]}>
              <MaterialCommunityIcons name="card-text" size={24} color={color} />
            </View>
          )}
          <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{description}</Text>
          <View style={styles.statTagsRow}>
            <View style={[styles.statTag, { borderColor: color }]}>
              <Text style={[styles.statTagValue, { color }]}>{effectLabel}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.buyButton, !canAfford ? styles.buyButtonDisabled : { backgroundColor: color }]}
          onPress={handlePress}
          activeOpacity={0.7}
          disabled={!canAfford}
        >
          <MaterialCommunityIcons name="cash" size={14} color={!canAfford ? GameColors.textMuted : '#000'} />
          <Text style={[styles.buyButtonText, !canAfford && styles.buyButtonTextDisabled]}>${cost.toLocaleString()}</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

export default function ShopScreen() {
  const {
    currentLevel,
    runCash,
    ownedItems,
    equippedWeaponId,
    equippedMods,
    intelLevels,
    modSlotsBonus,
    buyItem,
    sellItem,
    buyWeapon,
    buyWeaponMod,
    sellWeaponMod,
    buyIntelCard,
    buyContractModifier,
    buyDossier,
    buyGunsmith,
    weaponParts,
    exitShop,
  } = useGameState();

  const [rerollCount, setRerollCount] = useState(0);
  const [offerings, setOfferings] = useState<ItemDefinition[]>(() =>
    generateShopOfferings(currentLevel, ownedItems, 4)
  );
  const [weaponOfferings, setWeaponOfferings] = useState<WeaponDefinition[]>(() =>
    generateWeaponOfferings(equippedWeaponId, currentLevel, 2)
  );
  const [modOfferings, setModOfferings] = useState<WeaponModDefinition[]>(() =>
    generateModOfferings(currentLevel, equippedMods, 2)
  );
  const [intelOfferings, setIntelOfferings] = useState<IntelCardDefinition[]>(() =>
    generateIntelOfferings(currentLevel, intelLevels, 2)
  );
  const [contractOfferings, setContractOfferings] = useState<ContractModifierDefinition[]>(() =>
    generateContractOfferings(currentLevel, 2)
  );
  const [dossierOffering, setDossierOffering] = useState<DossierDefinition | null>(() =>
    generateDossierOffering(currentLevel)
  );
  const [gunsmithOfferings, setGunsmithOfferings] = useState<GunsmithCardDefinition[]>(() =>
    generateGunsmithOfferings(currentLevel, weaponParts, equippedWeaponId, 2)
  );

  const currentWeapon = getWeaponDefinition(equippedWeaponId);
  const currentWeaponIcon = currentWeapon ? WEAPON_ICON_MAP[currentWeapon.icon] : null;

  const rerollCost = 100 + rerollCount * 50;

  const permanentItems = useMemo(() => getOwnedPermanentItems(ownedItems), [ownedItems]);
  const consumableItems = useMemo(() => getOwnedConsumables(ownedItems), [ownedItems]);
  const canAddPerm = useMemo(() => canAddPermanentItem(ownedItems), [ownedItems]);
  const canAddCons = useMemo(() => canAddConsumable(ownedItems), [ownedItems]);

  const handleBuy = useCallback((itemDef: ItemDefinition) => {
    const success = buyItem(itemDef);
    if (success) {
      setOfferings(prev => prev.filter(i => i.id !== itemDef.id || itemDef.duration === 'consumable'));
    }
  }, [buyItem]);

  const handleBuyWeapon = useCallback((weaponDef: WeaponDefinition) => {
    const success = buyWeapon(weaponDef);
    if (success) {
      setWeaponOfferings(prev => prev.filter(w => w.id !== weaponDef.id));
    }
  }, [buyWeapon]);

  const handleBuyMod = useCallback((mod: WeaponModDefinition) => {
    const success = buyWeaponMod(mod);
    if (success) {
      setModOfferings(prev => prev.filter(m => m.id !== mod.id));
    }
  }, [buyWeaponMod]);

  const handleBuyIntel = useCallback((intel: IntelCardDefinition) => {
    const success = buyIntelCard(intel);
    if (success) {
      setIntelOfferings(prev => prev.filter(i => i.id !== intel.id));
    }
  }, [buyIntelCard]);

  const handleBuyContract = useCallback((contract: ContractModifierDefinition) => {
    const success = buyContractModifier(contract);
    if (success) {
      setContractOfferings(prev => prev.filter(c => c.id !== contract.id));
    }
  }, [buyContractModifier]);

  const handleBuyDossier = useCallback((dossier: DossierDefinition) => {
    const success = buyDossier(dossier);
    if (success) {
      setDossierOffering(null);
    }
  }, [buyDossier]);

  const handleBuyGunsmith = useCallback((gunsmith: GunsmithCardDefinition) => {
    const success = buyGunsmith(gunsmith);
    if (success) {
      setGunsmithOfferings(prev => prev.filter(g => g.id !== gunsmith.id));
    }
  }, [buyGunsmith]);

  const handleSell = useCallback((definitionId: string) => {
    sellItem(definitionId);
  }, [sellItem]);

  const handleReroll = useCallback(() => {
    if (runCash < rerollCost) return;
    setOfferings(generateShopOfferings(currentLevel, ownedItems, 4));
    setModOfferings(generateModOfferings(currentLevel, equippedMods, 2));
    setIntelOfferings(generateIntelOfferings(currentLevel, intelLevels, 2));
    setContractOfferings(generateContractOfferings(currentLevel, 2));
    setDossierOffering(generateDossierOffering(currentLevel));
    setGunsmithOfferings(generateGunsmithOfferings(currentLevel, weaponParts, equippedWeaponId, 2));
    setRerollCount(prev => prev + 1);
  }, [currentLevel, ownedItems, equippedMods, intelLevels, rerollCost, runCash, weaponParts, equippedWeaponId]);

  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/game/ui/shop-panel.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
        blurRadius={Platform.OS === 'web' ? 4 : 3}
      />
      <View style={styles.backgroundOverlay} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <View style={styles.titleRow}>
            <MaterialCommunityIcons name="storefront" size={28} color={GameColors.accentGold} />
            <Text style={styles.title}>BLACK MARKET</Text>
          </View>
          <View style={styles.cashDisplay}>
            <MaterialCommunityIcons name="cash-multiple" size={20} color={GameColors.cashGreen} />
            <Text style={styles.cashText}>${runCash.toLocaleString()}</Text>
          </View>
        </Animated.View>

        <ScoringPowerPanel ownedItems={ownedItems} currentLevel={currentLevel} />

        <View style={styles.divider} />

        <View style={styles.offeringsGrid}>
          {offerings.map((item, idx) => {
            const canEquip = item.duration === 'permanent' ? canAddPerm : canAddCons;
            return (
              <ShopItemCard
                key={item.id + '-' + rerollCount}
                item={item}
                canAfford={runCash >= item.cost}
                canEquip={canEquip}
                onBuy={() => handleBuy(item)}
                index={idx}
              />
            );
          })}
        </View>

        {weaponOfferings.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="pistol" size={18} color={GameColors.accentRed} />
              <Text style={styles.weaponSectionTitle}>ARMS DEALER</Text>
            </View>

            {currentWeapon && (
              <View style={styles.currentWeaponBar}>
                {currentWeaponIcon && (
                  <Image source={currentWeaponIcon} style={styles.currentWeaponIcon} resizeMode="contain" />
                )}
                <View>
                  <Text style={styles.currentWeaponLabel}>EQUIPPED</Text>
                  <Text style={styles.currentWeaponName}>{currentWeapon.name}</Text>
                </View>
              </View>
            )}

            <View style={styles.offeringsGrid}>
              {weaponOfferings.map((weapon, idx) => (
                <WeaponCard
                  key={weapon.id}
                  weapon={weapon}
                  currentWeaponId={equippedWeaponId}
                  canAfford={runCash >= weapon.cost}
                  onBuy={() => handleBuyWeapon(weapon)}
                  index={idx}
                />
              ))}
            </View>
          </>
        )}

        {modOfferings.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="wrench" size={18} color={CARD_TYPE_COLORS.weaponMod} />
              <Text style={[styles.weaponSectionTitle, { color: CARD_TYPE_COLORS.weaponMod }]}>
                ARMORY ({equippedMods.length}/{MAX_WEAPON_MOD_SLOTS + modSlotsBonus})
              </Text>
            </View>

            {equippedMods.length > 0 && (
              <View style={styles.equippedModsRow}>
                {equippedMods.map((modId) => {
                  const mod = getModDefinition(modId);
                  if (!mod) return null;
                  const modIcon = CARD_ICON_MAP[mod.icon];
                  return (
                    <TouchableOpacity
                      key={modId}
                      style={styles.equippedModBadge}
                      onLongPress={() => sellWeaponMod(modId)}
                      delayLongPress={500}
                    >
                      {modIcon && <Image source={modIcon} style={styles.equippedModIcon} resizeMode="contain" />}
                      <Text style={styles.equippedModName} numberOfLines={1}>{mod.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View style={styles.offeringsGrid}>
              {modOfferings.map((mod, idx) => (
                <ModCard
                  key={mod.id}
                  mod={mod}
                  canAfford={runCash >= mod.cost}
                  canEquip={equippedMods.length < MAX_WEAPON_MOD_SLOTS + modSlotsBonus}
                  onBuy={() => handleBuyMod(mod)}
                  index={idx}
                />
              ))}
            </View>
          </>
        )}

        {gunsmithOfferings.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="hammer-wrench" size={18} color={CARD_TYPE_COLORS.gunsmith} />
              <Text style={[styles.weaponSectionTitle, { color: CARD_TYPE_COLORS.gunsmith }]}>GUNSMITH</Text>
            </View>

            <Animated.View entering={FadeInDown.delay(50).duration(300)} style={gsOverviewStyles.container}>
              {(() => {
                const parts = getWeaponPartsForWeapon(weaponParts, equippedWeaponId);
                return WEAPON_PART_TYPES.map((pt) => {
                  const level = parts[pt];
                  const config = WEAPON_PART_CONFIGS[pt];
                  return (
                    <View key={pt} style={gsOverviewStyles.partRow}>
                      <Text style={gsOverviewStyles.partName}>{config.label.toUpperCase()}</Text>
                      <View style={gsOverviewStyles.barTrack}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <View
                            key={i}
                            style={[
                              gsOverviewStyles.barSeg,
                              i < level && gsOverviewStyles.barSegFilled,
                            ]}
                          />
                        ))}
                      </View>
                      <Text style={[gsOverviewStyles.lvlText, level > 0 && { color: CARD_TYPE_COLORS.gunsmith }]}>
                        LV.{level}
                      </Text>
                    </View>
                  );
                });
              })()}
            </Animated.View>

            <View style={styles.offeringsGrid}>
              {gunsmithOfferings.map((gs, idx) => {
                const parts = getWeaponPartsForWeapon(weaponParts, equippedWeaponId);
                let partLabel = '';
                if (gs.effect.partType) {
                  const cfg = WEAPON_PART_CONFIGS[gs.effect.partType];
                  const curLvl = parts[gs.effect.partType];
                  partLabel = `${cfg.label}: Lv.${curLvl} → Lv.${Math.min(curLvl + gs.effect.levels, 5)}`;
                }
                return (
                  <GenericCardShop
                    key={gs.id}
                    name={gs.name}
                    description={gs.description}
                    icon={gs.icon}
                    cost={gs.cost}
                    cardType="gunsmith"
                    effectLabel={partLabel || gs.effectLabel}
                    canAfford={runCash >= gs.cost}
                    onBuy={() => handleBuyGunsmith(gs)}
                    index={idx}
                  />
                );
              })}
            </View>
          </>
        )}

        {intelOfferings.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="brain" size={18} color={CARD_TYPE_COLORS.intel} />
              <Text style={[styles.weaponSectionTitle, { color: CARD_TYPE_COLORS.intel }]}>INTELLIGENCE</Text>
            </View>
            <View style={styles.offeringsGrid}>
              {intelOfferings.map((intel, idx) => {
                const currentLvl = intelLevels[intel.performanceType] ?? 0;
                const nextVal = currentLvl < intel.baseBonusValues.length ? intel.baseBonusValues[currentLvl] : null;
                return (
                  <GenericCardShop
                    key={intel.id}
                    name={intel.name}
                    description={intel.description}
                    icon={intel.icon}
                    cost={intel.cost}
                    cardType="intel"
                    effectLabel={nextVal !== null ? `Lvl ${currentLvl} → ${currentLvl + 1} (${nextVal}x)` : 'MAX LEVEL'}
                    canAfford={runCash >= intel.cost && nextVal !== null}
                    onBuy={() => handleBuyIntel(intel)}
                    index={idx}
                  />
                );
              })}
            </View>
          </>
        )}

        {contractOfferings.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="file-document" size={18} color={CARD_TYPE_COLORS.contract} />
              <Text style={[styles.weaponSectionTitle, { color: CARD_TYPE_COLORS.contract }]}>CONTRACTS</Text>
            </View>
            <View style={styles.offeringsGrid}>
              {contractOfferings.map((contract, idx) => (
                <GenericCardShop
                  key={contract.id}
                  name={contract.name}
                  description={contract.description}
                  icon={contract.icon}
                  cost={contract.cost}
                  cardType="contract"
                  effectLabel={contract.effectLabel}
                  canAfford={runCash >= contract.cost}
                  onBuy={() => handleBuyContract(contract)}
                  index={idx}
                />
              ))}
            </View>
          </>
        )}

        {dossierOffering && (
          <>
            <View style={styles.divider} />
            <View style={styles.weaponSectionHeader}>
              <MaterialCommunityIcons name="folder-star" size={18} color={CARD_TYPE_COLORS.dossier} />
              <Text style={[styles.weaponSectionTitle, { color: CARD_TYPE_COLORS.dossier }]}>DOSSIER</Text>
            </View>
            <View style={styles.offeringsGrid}>
              <GenericCardShop
                name={dossierOffering.name}
                description={dossierOffering.description}
                icon={dossierOffering.icon}
                cost={dossierOffering.cost}
                cardType="dossier"
                effectLabel={dossierOffering.effectLabel}
                canAfford={runCash >= dossierOffering.cost}
                onBuy={() => handleBuyDossier(dossierOffering)}
                index={0}
              />
            </View>
          </>
        )}

        <Animated.View entering={FadeInUp.delay(500).duration(300)} style={styles.rerollRow}>
          <TouchableOpacity
            style={[
              styles.rerollButton,
              runCash < rerollCost && styles.rerollButtonDisabled,
            ]}
            onPress={handleReroll}
            activeOpacity={0.7}
            disabled={runCash < rerollCost}
            testID="shop-reroll"
          >
            <Ionicons
              name="refresh"
              size={18}
              color={runCash >= rerollCost ? GameColors.accentGold : GameColors.textMuted}
            />
            <Text style={[
              styles.rerollText,
              runCash < rerollCost && styles.rerollTextDisabled,
            ]}>
              REROLL ${rerollCost}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.divider} />

        <Animated.View entering={FadeInUp.delay(600).duration(300)} style={styles.inventorySection}>
          <Text style={styles.sectionLabel}>
            YOUR ITEMS ({permanentItems.length}/{MAX_PERMANENT_SLOTS})
          </Text>
          {permanentItems.length > 0 ? (
            <View style={styles.ownedRow}>
              {permanentItems.map((item) => (
                <OwnedItemBadge
                  key={item.id}
                  item={item}
                  onSell={() => handleSell(item.id)}
                />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No items yet</Text>
          )}

          {consumableItems.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { marginTop: 12 }]}>
                CONSUMABLES ({consumableItems.length}/{MAX_CONSUMABLE_SLOTS})
              </Text>
              <View style={styles.ownedRow}>
                {consumableItems.map((item, idx) => (
                  <OwnedItemBadge
                    key={item.id + '-' + idx}
                    item={item}
                    onSell={() => handleSell(item.id)}
                  />
                ))}
              </View>
            </>
          )}

          <Text style={styles.sellHint}>Long press an item to sell at 50% value</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(700).duration(300)} style={styles.continueSection}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={exitShop}
            activeOpacity={0.8}
            testID="shop-continue"
          >
            <Text style={styles.continueText}>NEXT LEVEL</Text>
            <Ionicons name="arrow-forward" size={20} color={GameColors.background} />
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  backgroundImage: {
    position: 'absolute',
    width: SCREEN_W,
    height: SCREEN_H,
    opacity: 0.15,
  },
  backgroundOverlay: {
    position: 'absolute',
    width: SCREEN_W,
    height: SCREEN_H,
    backgroundColor: 'rgba(10, 10, 10, 0.7)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 14,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    letterSpacing: 3,
  },
  cashDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.25)',
  },
  cashText: {
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    color: GameColors.cashGreen,
    fontVariant: ['tabular-nums' as const],
  },
  divider: {
    height: 1,
    backgroundColor: GameColors.uiPanelBorder,
    marginVertical: 16,
  },
  offeringsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  cardOuter: {
    width: CARD_WIDTH,
  },
  card: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    overflow: 'hidden',
  },
  cardDisabled: {
    opacity: 0.5,
  },
  cardCategoryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cardCategoryText: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: '#000',
    letterSpacing: 1.5,
  },
  cardDurationTag: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: 'rgba(0,0,0,0.6)',
    letterSpacing: 1,
  },
  cardBody: {
    alignItems: 'center',
    padding: 12,
    paddingBottom: 8,
  },
  cardIcon: {
    width: 36,
    height: 36,
    marginBottom: 8,
  },
  cardIconPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardName: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 28,
  },
  statTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
    marginTop: 6,
  },
  statTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  statTagValue: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
  },
  statTagLabel: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    opacity: 0.7,
    letterSpacing: 0.5,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  buyButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  buyButtonText: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: '#000',
  },
  buyButtonTextDisabled: {
    color: GameColors.textMuted,
  },
  slotFullText: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentRed,
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 1,
  },
  rerollRow: {
    alignItems: 'center',
    marginTop: 16,
  },
  rerollButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: GameColors.accentGold,
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
  },
  rerollButtonDisabled: {
    borderColor: GameColors.textMuted,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  rerollText: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    letterSpacing: 1,
  },
  rerollTextDisabled: {
    color: GameColors.textMuted,
  },
  inventorySection: {
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 2,
    marginBottom: 10,
  },
  ownedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ownedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  ownedBadgeIcon: {
    width: 18,
    height: 18,
  },
  ownedBadgeName: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    maxWidth: 80,
  },
  ownedBadgeStat: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    marginTop: 1,
  },
  emptyText: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
  },
  sellHint: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    marginTop: 10,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  continueSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: GameColors.cashGreen,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 200,
  },
  continueText: {
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    color: GameColors.background,
    letterSpacing: 2,
  },
  weaponSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  weaponSectionTitle: {
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentRed,
    letterSpacing: 3,
  },
  currentWeaponBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    padding: 10,
    marginBottom: 12,
  },
  currentWeaponIcon: {
    width: 48,
    height: 28,
  },
  currentWeaponLabel: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 2,
  },
  currentWeaponName: {
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    color: GameColors.textPrimary,
  },
  weaponCardOuter: {
    width: CARD_WIDTH,
  },
  weaponCard: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    overflow: 'hidden',
  },
  weaponCardBody: {
    alignItems: 'center',
    padding: 12,
    paddingBottom: 8,
  },
  weaponCardIcon: {
    width: 56,
    height: 32,
    marginBottom: 8,
  },
  weaponStatsColumn: {
    width: '100%',
    marginTop: 6,
    gap: 2,
  },
  weaponStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  weaponStatLabel: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 0.5,
  },
  weaponStatValue: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
  },
  equippedModsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  equippedModBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(232, 146, 30, 0.12)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(232, 146, 30, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 6,
  },
  equippedModIcon: {
    width: 20,
    height: 20,
  },
  equippedModName: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: '#E8921E',
    maxWidth: 80,
  },
});
