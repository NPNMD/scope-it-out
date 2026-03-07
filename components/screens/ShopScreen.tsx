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
import { useGameState } from '@/contexts/GameStateContext';
import {
  ItemDefinition,
  OwnedItem,
  generateShopOfferings,
  getItemDefinition,
  getOwnedPermanentItems,
  getOwnedConsumables,
  getSellPrice,
  MAX_PERMANENT_SLOTS,
  MAX_CONSUMABLE_SLOTS,
  canAddPermanentItem,
  canAddConsumable,
} from '@/engine/itemSystem';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const CARD_WIDTH = Math.min((SCREEN_W - 64) / 2, 170);

const ICON_MAP: Record<string, any> = {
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
      <Text style={styles.ownedBadgeName} numberOfLines={1}>{item.name}</Text>
    </TouchableOpacity>
  );
}

export default function ShopScreen() {
  const {
    currentLevel,
    runCash,
    ownedItems,
    buyItem,
    sellItem,
    exitShop,
  } = useGameState();

  const [rerollCount, setRerollCount] = useState(0);
  const [offerings, setOfferings] = useState<ItemDefinition[]>(() =>
    generateShopOfferings(currentLevel, ownedItems, 4)
  );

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

  const handleSell = useCallback((definitionId: string) => {
    sellItem(definitionId);
  }, [sellItem]);

  const handleReroll = useCallback(() => {
    if (runCash < rerollCost) return;
    setOfferings(generateShopOfferings(currentLevel, ownedItems, 4));
    setRerollCount(prev => prev + 1);
  }, [currentLevel, ownedItems, rerollCost, runCash]);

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
    fontSize: 22,
    fontWeight: '900' as const,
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
    fontSize: 18,
    fontWeight: '800' as const,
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
    fontSize: 9,
    fontWeight: '800' as const,
    color: '#000',
    letterSpacing: 1.5,
  },
  cardDurationTag: {
    fontSize: 9,
    fontWeight: '800' as const,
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
    fontSize: 13,
    fontWeight: '700' as const,
    color: GameColors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 10,
    color: GameColors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
    minHeight: 28,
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
    fontSize: 13,
    fontWeight: '800' as const,
    color: '#000',
  },
  buyButtonTextDisabled: {
    color: GameColors.textMuted,
  },
  slotFullText: {
    fontSize: 9,
    fontWeight: '700' as const,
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
    fontSize: 12,
    fontWeight: '700' as const,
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
    fontSize: 10,
    fontWeight: '700' as const,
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
    fontSize: 11,
    fontWeight: '600' as const,
    color: GameColors.textSecondary,
    maxWidth: 80,
  },
  emptyText: {
    fontSize: 12,
    color: GameColors.textMuted,
    fontStyle: 'italic',
  },
  sellHint: {
    fontSize: 9,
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
    fontSize: 16,
    fontWeight: '800' as const,
    color: GameColors.background,
    letterSpacing: 2,
  },
});
