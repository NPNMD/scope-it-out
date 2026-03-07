import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { GameColors } from '@/constants/colors';
import { ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';
import { useGameState } from '@/contexts/GameStateContext';
import { getOwnedPermanentItems, getOwnedConsumables, ItemDefinition } from '@/engine/itemSystem';
import { getWeaponDefinition } from '@/engine/weaponSystem';
import { getLocation } from '@/engine/locationManager';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ICON_MAP = ITEM_ICON_MAP;

function ItemIcon({ icon, size }: { icon: string; size: number; color?: string }) {
  const iconSource = ICON_MAP[icon];
  if (!iconSource) {
    return <Ionicons name="help-circle-outline" size={size} color="#888" />;
  }
  return <Image source={iconSource} style={{ width: size, height: size }} resizeMode="contain" />;
}

function AnimatedItemSlot({ item, index }: { item: ItemDefinition; index: number }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withDelay(1400 + index * 100, withTiming(1, { duration: 300 }));
    scale.value = withDelay(1400 + index * 100, withSpring(1, { damping: 12 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.itemSlot, style]}>
      <ItemIcon icon={item.icon} size={20} color={GameColors.accentGold} />
      <Text style={styles.itemSlotName} numberOfLines={1}>{item.name}</Text>
    </Animated.View>
  );
}

function StatRow({ label, value, delay, color }: { label: string; value: string; delay: number; color: string }) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-30);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
    translateX.value = withDelay(delay, withTiming(0, { duration: 400, easing: Easing.out(Easing.exp) }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View style={[styles.statRow, style]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </Animated.View>
  );
}

export default function LevelStartScreen() {
  const {
    currentLevel,
    levelConfig,
    isEndless,
    ownedItems,
    equippedWeaponId,
    effectiveBulletsPerBounty,
    effectiveBountyCount,
    startLevel,
  } = useGameState();

  const weapon = getWeaponDefinition(equippedWeaponId);
  const weaponIcon = weapon ? WEAPON_ICON_MAP[weapon.icon] : null;
  const location = getLocation(levelConfig?.locationId ?? 'downtown');

  const curtainProgress = useSharedValue(0);
  const levelNumberScale = useSharedValue(3);
  const levelNumberOpacity = useSharedValue(0);
  const thresholdOpacity = useSharedValue(0);
  const thresholdScale = useSharedValue(0.8);
  const difficultyOpacity = useSharedValue(0);
  const locationOpacity = useSharedValue(0);
  const lineWidth = useSharedValue(0);
  const beginOpacity = useSharedValue(0);
  const beginScale = useSharedValue(0.9);
  const bgPulse = useSharedValue(0);

  const permanentItems = getOwnedPermanentItems(ownedItems);
  const consumables = getOwnedConsumables(ownedItems);

  useEffect(() => {
    curtainProgress.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });

    levelNumberOpacity.value = withDelay(200, withTiming(1, { duration: 400 }));
    levelNumberScale.value = withDelay(200, withSequence(
      withSpring(1, { damping: 8, stiffness: 200 }),
    ));

    difficultyOpacity.value = withDelay(500, withTiming(1, { duration: 400 }));
    locationOpacity.value = withDelay(350, withTiming(1, { duration: 400 }));

    lineWidth.value = withDelay(600, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));

    thresholdOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
    thresholdScale.value = withDelay(800, withSpring(1, { damping: 12 }));

    beginOpacity.value = withDelay(1800, withTiming(1, { duration: 500 }));
    beginScale.value = withDelay(1800, withSpring(1, { damping: 10 }));

    bgPulse.value = withDelay(200, withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(0, { duration: 1000 }),
    ));
  }, []);

  const curtainTopStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(curtainProgress.value, [0, 1], [0, -SCREEN_HEIGHT / 2]) }],
  }));

  const curtainBottomStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(curtainProgress.value, [0, 1], [0, SCREEN_HEIGHT / 2]) }],
  }));

  const levelNumberStyle = useAnimatedStyle(() => ({
    opacity: levelNumberOpacity.value,
    transform: [{ scale: levelNumberScale.value }],
  }));

  const difficultyStyle = useAnimatedStyle(() => ({
    opacity: difficultyOpacity.value,
  }));

  const locationStyle = useAnimatedStyle(() => ({
    opacity: locationOpacity.value,
  }));

  const lineStyle = useAnimatedStyle(() => ({
    width: interpolate(lineWidth.value, [0, 1], [0, SCREEN_WIDTH * 0.6]),
    opacity: lineWidth.value,
  }));

  const thresholdStyle = useAnimatedStyle(() => ({
    opacity: thresholdOpacity.value,
    transform: [{ scale: thresholdScale.value }],
  }));

  const beginStyle = useAnimatedStyle(() => ({
    opacity: beginOpacity.value,
    transform: [{ scale: beginScale.value }],
  }));

  const bgFlashStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      bgPulse.value,
      [0, 1],
      ['rgba(255, 34, 68, 0)', 'rgba(255, 34, 68, 0.08)']
    ),
  }));

  const threshold = levelConfig?.threshold ?? 0;
  const difficultyLabel = levelConfig?.difficultyLabel ?? '';

  const difficultyColor =
    difficultyLabel === 'Routine' ? GameColors.tierSafe :
    difficultyLabel === 'Standard' ? GameColors.accentGold :
    difficultyLabel === 'Challenging' ? GameColors.heatMid :
    difficultyLabel === 'Dangerous' ? GameColors.accentRed :
    GameColors.heatCritical;

  return (
    <View style={styles.container}>
      <Animated.View style={[StyleSheet.absoluteFill, bgFlashStyle]} />

      <Animated.View style={[styles.curtain, styles.curtainTop, curtainTopStyle]} />
      <Animated.View style={[styles.curtain, styles.curtainBottom, curtainBottomStyle]} />

      <View style={styles.content}>
        <View style={styles.topSection}>
          <Animated.View style={difficultyStyle}>
            <Text style={[styles.difficultyLabel, { color: difficultyColor }]}>
              {isEndless ? 'ENDLESS' : difficultyLabel.toUpperCase()}
            </Text>
          </Animated.View>

          <Animated.View style={levelNumberStyle}>
            <Text style={styles.levelLabel}>LEVEL</Text>
            <Text style={styles.levelNumber}>{currentLevel}</Text>
          </Animated.View>

          <Animated.View style={locationStyle}>
            <Text style={styles.locationName}>{location.name.toUpperCase()}</Text>
            <Text style={styles.locationDesc}>{location.description}</Text>
          </Animated.View>

          <Animated.View style={[styles.dividerLine, lineStyle]} />
        </View>

        <View style={styles.middleSection}>
          <Animated.View style={thresholdStyle}>
            <Text style={styles.thresholdLabel}>SCORE THRESHOLD</Text>
            <Text style={styles.thresholdValue}>${threshold.toLocaleString()}</Text>
          </Animated.View>

          <View style={styles.statsContainer}>
            <StatRow
              label="BOUNTIES"
              value={`${effectiveBountyCount}`}
              delay={900}
              color={GameColors.accentGold}
            />
            <StatRow
              label="BULLETS / BOUNTY"
              value={`${effectiveBulletsPerBounty}`}
              delay={1000}
              color={GameColors.textPrimary}
            />
            <StatRow
              label="TIME LIMIT"
              value={`${levelConfig?.timeLimit ?? 0}s`}
              delay={1100}
              color={GameColors.breathFull}
            />
            <StatRow
              label="BASE REWARD"
              value={`$${(levelConfig?.baseCashPerBounty ?? 0).toLocaleString()}`}
              delay={1200}
              color={GameColors.cashGreen}
            />
          </View>
        </View>

        {(permanentItems.length > 0 || weapon) && (
          <View style={styles.loadoutSection}>
            <Text style={styles.loadoutTitle}>LOADOUT</Text>
            {weapon && (
              <View style={styles.weaponLoadoutRow}>
                {weaponIcon && (
                  <Image source={weaponIcon} style={styles.weaponLoadoutIcon} resizeMode="contain" />
                )}
                <View>
                  <Text style={styles.weaponLoadoutName}>{weapon.name}</Text>
                  <Text style={styles.weaponLoadoutClass}>{weapon.weaponClass.toUpperCase()}</Text>
                </View>
              </View>
            )}
            <View style={styles.itemsRow}>
              {permanentItems.map((item, i) => (
                <AnimatedItemSlot key={item.id + i} item={item} index={i} />
              ))}
            </View>
            {consumables.length > 0 && (
              <View style={styles.consumablesRow}>
                {consumables.map((item, i) => (
                  <View key={`c-${item.id}-${i}`} style={styles.consumableTag}>
                    <ItemIcon icon={item.icon} size={14} color={GameColors.breathFull} />
                    <Text style={styles.consumableText}>{item.name}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <Animated.View style={[styles.beginContainer, beginStyle]}>
          <Pressable
            style={({ pressed }) => [
              styles.beginButton,
              pressed && styles.beginButtonPressed,
            ]}
            onPress={startLevel}
          >
            <Ionicons name="locate" size={24} color={GameColors.background} />
            <Text style={styles.beginText}>BEGIN</Text>
          </Pressable>
        </Animated.View>
      </View>

      <View style={styles.cornerTL} />
      <View style={styles.cornerTR} />
      <View style={styles.cornerBL} />
      <View style={styles.cornerBR} />
    </View>
  );
}

const CORNER_SIZE = 20;
const CORNER_THICKNESS = 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    overflow: 'hidden',
  },
  curtain: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT / 2,
    backgroundColor: '#111',
    zIndex: 10,
  },
  curtainTop: {
    top: 0,
  },
  curtainBottom: {
    bottom: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    zIndex: 5,
  },
  topSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  difficultyLabel: {
    fontSize: 13,
    fontWeight: '700' as const,
    letterSpacing: 6,
    marginBottom: 8,
  },
  levelLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: GameColors.textMuted,
    letterSpacing: 8,
    textAlign: 'center',
  },
  levelNumber: {
    fontSize: 64,
    fontWeight: '900' as const,
    color: GameColors.textPrimary,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 34, 68, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: GameColors.textPrimary,
    letterSpacing: 4,
    textAlign: 'center' as const,
    marginTop: 8,
  },
  locationDesc: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: GameColors.textMuted,
    textAlign: 'center' as const,
    marginTop: 4,
  },
  dividerLine: {
    height: 2,
    backgroundColor: GameColors.accentRed,
    marginTop: 16,
    borderRadius: 1,
  },
  middleSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  thresholdLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: GameColors.textMuted,
    letterSpacing: 4,
    marginBottom: 6,
  },
  thresholdValue: {
    fontSize: 36,
    fontWeight: '900' as const,
    color: GameColors.accentRed,
    textAlign: 'center',
    textShadowColor: 'rgba(255, 34, 68, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
    marginBottom: 24,
  },
  statsContainer: {
    width: '100%',
    maxWidth: 280,
    gap: 10,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: GameColors.textMuted,
    letterSpacing: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800' as const,
  },
  loadoutSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  loadoutTitle: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: GameColors.textMuted,
    letterSpacing: 4,
    marginBottom: 10,
  },
  itemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  itemSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.2)',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  itemSlotName: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: GameColors.accentGold,
    maxWidth: 80,
  },
  consumablesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  consumableTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 204, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 204, 255, 0.2)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  consumableText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: GameColors.breathFull,
  },
  weaponLoadoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 68, 68, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 68, 0.15)',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  weaponLoadoutIcon: {
    width: 40,
    height: 24,
  },
  weaponLoadoutName: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: GameColors.textPrimary,
  },
  weaponLoadoutClass: {
    fontSize: 9,
    fontWeight: '600' as const,
    color: GameColors.textMuted,
    letterSpacing: 2,
  },
  beginContainer: {
    marginTop: 16,
  },
  beginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GameColors.accentRed,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 4,
    gap: 10,
  },
  beginButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  beginText: {
    fontSize: 18,
    fontWeight: '900' as const,
    color: GameColors.background,
    letterSpacing: 6,
  },
  cornerTL: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.25)',
    zIndex: 20,
  },
  cornerTR: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.25)',
    zIndex: 20,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS,
    borderLeftWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.25)',
    zIndex: 20,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS,
    borderRightWidth: CORNER_THICKNESS,
    borderColor: 'rgba(255, 34, 68, 0.25)',
    zIndex: 20,
  },
});
