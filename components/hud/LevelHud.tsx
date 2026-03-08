import React, { useState, useMemo } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Modal, Pressable, Dimensions, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useGameState } from '@/contexts/GameStateContext';
import { getOwnedPermanentItems, getItemDefinition, MAX_PERMANENT_SLOTS } from '@/engine/itemSystem';
import { getWeaponDefinition } from '@/engine/weaponSystem';
import { calculateScoringPower } from '@/engine/scoreCalculator';
import { getTargetAsset, TARGET_NAMES } from '@/engine/assetRegistry';
import { getWeaponPartsForWeapon, WEAPON_PART_TYPES, MAX_PART_LEVEL, WeaponPartType } from '@/engine/weaponParts';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';

const { width: SCREEN_W } = Dimensions.get('window');
const PORTRAIT_SIZE = 110;
const CARD_W = 44;
const CARD_H = 58;
const WEAPON_CARD_W = 56;
const WEAPON_CARD_H = 58;
const EMPTY_SLOT_W = 40;
const EMPTY_SLOT_H = 54;

const CATEGORY_COLORS: Record<string, string> = {
  multiplier: '#FF4444',
  resource: '#44AAFF',
  scope: '#44FF88',
  score: '#FFD700',
  consumable: '#FF88FF',
};

function ScoringPills({ baseCash, mult }: { baseCash: number; mult: number }) {
  return (
    <View style={pillStyles.container}>
      <View style={pillStyles.basePill}>
        <Text style={pillStyles.baseLabel}>$</Text>
        <Text style={pillStyles.baseValue}>{baseCash.toLocaleString()}</Text>
      </View>
      <View style={pillStyles.operatorPill}>
        <Text style={pillStyles.operatorText}>×</Text>
      </View>
      <View style={pillStyles.multPill}>
        <Text style={pillStyles.multValue}>{mult.toFixed(1)}</Text>
      </View>
    </View>
  );
}

function WeaponCard({ weaponId }: { weaponId: string }) {
  const weapon = getWeaponDefinition(weaponId);
  if (!weapon) return null;
  const iconSource = WEAPON_ICON_MAP[weapon.icon];

  return (
    <View style={cardStyles.weaponCard}>
      <View style={cardStyles.weaponCardInner}>
        {iconSource ? (
          <Image source={iconSource} style={cardStyles.weaponIcon} resizeMode="contain" />
        ) : (
          <MaterialCommunityIcons name="pistol" size={24} color={GameColors.textMuted} />
        )}
      </View>
      <Text style={cardStyles.weaponName} numberOfLines={1}>{weapon.name}</Text>
      <View style={cardStyles.weaponClassBadge}>
        <Text style={cardStyles.weaponClassText}>{weapon.weaponClass.toUpperCase()}</Text>
      </View>
    </View>
  );
}

function ItemCard({ definitionId }: { definitionId: string }) {
  const item = getItemDefinition(definitionId);
  if (!item) return null;
  const iconSource = ITEM_ICON_MAP[item.icon];
  const catColor = CATEGORY_COLORS[item.category] || GameColors.accentGold;

  return (
    <View style={[cardStyles.itemCard, { borderColor: catColor }]}>
      <View style={[cardStyles.itemCardTop, { backgroundColor: catColor + '18' }]}>
        {iconSource ? (
          <Image source={iconSource} style={cardStyles.itemIcon} resizeMode="contain" />
        ) : (
          <MaterialCommunityIcons name="diamond-stone" size={20} color={catColor} />
        )}
      </View>
      <View style={cardStyles.itemCardBottom}>
        <Text style={[cardStyles.itemName, { color: catColor }]} numberOfLines={2}>{item.name}</Text>
      </View>
      {item.effect.flatMult ? (
        <View style={[cardStyles.itemEffectBadge, { backgroundColor: '#FF4444' }]}>
          <Text style={cardStyles.itemEffectText}>+{item.effect.flatMult}×</Text>
        </View>
      ) : item.effect.conditionalMult ? (
        <View style={[cardStyles.itemEffectBadge, { backgroundColor: '#FF6644' }]}>
          <Text style={cardStyles.itemEffectText}>+{item.effect.conditionalMult.value}×</Text>
        </View>
      ) : null}
    </View>
  );
}

function EmptySlot() {
  return (
    <View style={cardStyles.emptySlot}>
      <View style={cardStyles.emptySlotInner}>
        <MaterialCommunityIcons name="plus" size={14} color="rgba(255,255,255,0.15)" />
      </View>
    </View>
  );
}

function WeaponPartsMicro({ weaponParts, equippedWeaponId }: { weaponParts: any; equippedWeaponId: string }) {
  const parts = getWeaponPartsForWeapon(weaponParts, equippedWeaponId);
  const hasAny = WEAPON_PART_TYPES.some(pt => parts[pt] > 0);
  if (!hasAny) return null;

  return (
    <View style={hudPartsStyles.container}>
      {WEAPON_PART_TYPES.map((pt) => {
        const level = parts[pt];
        if (level === 0) return null;
        return (
          <View key={pt} style={hudPartsStyles.partDot}>
            {Array.from({ length: level }).map((_, i) => (
              <View key={i} style={hudPartsStyles.dot} />
            ))}
          </View>
        );
      })}
    </View>
  );
}

const hudPartsStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 1,
  },
  partDot: {
    flexDirection: 'row',
    gap: 1,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#2ECC71',
  },
});

function LoadoutRow({ ownedItems, equippedWeaponId }: { ownedItems: any[]; equippedWeaponId: string }) {
  const permanentItems = getOwnedPermanentItems(ownedItems);
  const emptySlots = Math.max(0, MAX_PERMANENT_SLOTS - permanentItems.length);

  return (
    <View style={cardStyles.loadoutRow}>
      <WeaponCard weaponId={equippedWeaponId} />
      <View style={cardStyles.divider} />
      {permanentItems.map((item, idx) => (
        <ItemCard key={idx} definitionId={item.id} />
      ))}
      {Array.from({ length: emptySlots }).map((_, idx) => (
        <EmptySlot key={`empty-${idx}`} />
      ))}
    </View>
  );
}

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
      <View style={styles.thresholdTrack}>
        <View style={[styles.thresholdFill, { width: `${percent}%`, backgroundColor: barColor }]} />
      </View>
      <View style={styles.thresholdLabels}>
        <Text style={styles.thresholdScore}>${score.toLocaleString()}</Text>
        <Text style={styles.thresholdTarget}>/ ${threshold.toLocaleString()}</Text>
      </View>
    </View>
  );
}

function TargetPortraitRow({ targetIndices, killedTargetIndices }: { targetIndices: number[]; killedTargetIndices: number[] }) {
  const [dossierOpen, setDossierOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.targetPortraitRow}
        onPress={() => setDossierOpen(true)}
        activeOpacity={0.7}
        testID="target-portrait-row"
      >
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
        <View style={styles.viewDossierHint}>
          <Ionicons name="eye-outline" size={12} color={GameColors.textMuted} />
        </View>
      </TouchableOpacity>

      <DossierModal
        visible={dossierOpen}
        onClose={() => setDossierOpen(false)}
        targetIndices={targetIndices}
        killedTargetIndices={killedTargetIndices}
      />
    </>
  );
}

function DossierModal({ visible, onClose, targetIndices, killedTargetIndices }: {
  visible: boolean;
  onClose: () => void;
  targetIndices: number[];
  killedTargetIndices: number[];
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={dossierStyles.modalBackdrop} onPress={onClose}>
        <Pressable style={dossierStyles.modalCard} onPress={() => {}}>
          <View style={dossierStyles.cardHeader}>
            <Text style={dossierStyles.cardLabel}>TARGET DOSSIER</Text>
            <TouchableOpacity onPress={onClose} testID="dossier-close">
              <Ionicons name="close" size={24} color={GameColors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={dossierStyles.cardBody} contentContainerStyle={dossierStyles.cardBodyContent}>
            {targetIndices.map((tIdx, i) => {
              const portrait = getTargetAsset(tIdx);
              const name = TARGET_NAMES[tIdx] ?? 'Unknown';
              const isKilled = killedTargetIndices.includes(tIdx);

              return (
                <View key={`${tIdx}-${i}`} style={[dossierStyles.targetEntry, isKilled && dossierStyles.targetEntryKilled]}>
                  <View style={dossierStyles.portraitContainer}>
                    {portrait ? (
                      <View style={dossierStyles.portraitClip}>
                        <Image
                          source={portrait as any}
                          style={{ width: PORTRAIT_SIZE, height: PORTRAIT_SIZE }}
                          resizeMode="contain"
                        />
                      </View>
                    ) : (
                      <View style={dossierStyles.portraitClip}>
                        <Ionicons name="person" size={48} color={GameColors.textMuted} />
                      </View>
                    )}
                    <View style={dossierStyles.portraitFrame} />
                    {isKilled && (
                      <View style={dossierStyles.killedOverlay}>
                        <Text style={dossierStyles.killedX}>ELIMINATED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={dossierStyles.targetLabel}>TARGET {i + 1}</Text>
                  <Text style={[dossierStyles.targetName, isKilled && dossierStyles.targetNameKilled]}>{name}</Text>
                </View>
              );
            })}
          </ScrollView>

          <View style={dossierStyles.cardFooter}>
            <Text style={dossierStyles.footerText}>CONFIDENTIAL</Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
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
    weaponParts,
  } = useGameState();

  const threshold = levelConfig?.threshold ?? 0;
  const difficultyLabel = levelConfig?.difficultyLabel ?? '';

  const scoringPower = useMemo(() => {
    if (!levelConfig) return null;
    return calculateScoringPower(
      levelConfig.baseCashPerBounty,
      levelConfig.bountyCount,
      ownedItems,
      levelConfig.crowdDensity
    );
  }, [levelConfig, ownedItems]);

  const baseCashDisplay = scoringPower?.adjustedBaseCash ?? levelConfig?.baseCashPerBounty ?? 0;
  const multDisplay = scoringPower ? (1 + scoringPower.passiveMult) : 1.0;

  return (
    <View style={styles.container}>
      <View style={styles.topInfoBar}>
        <View style={styles.levelSection}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>
              {isEndless ? 'E' : 'LV'}{currentLevel}
            </Text>
          </View>
          {difficultyLabel ? (
            <Text style={styles.difficultyText}>{difficultyLabel}</Text>
          ) : null}
        </View>

        <ScoringPills baseCash={baseCashDisplay} mult={multDisplay} />

        <View style={styles.bountySection}>
          <View style={styles.bountyInfo}>
            <Ionicons name="skull-outline" size={12} color={GameColors.accentRed} />
            <Text style={styles.bountyText}>
              {currentBountyIndex + 1}/{totalBounties}
            </Text>
          </View>
          <BulletIndicator total={effectiveBulletsPerBounty} remaining={bulletsRemaining} />
        </View>
      </View>

      <LoadoutRow ownedItems={ownedItems} equippedWeaponId={equippedWeaponId} />

      <WeaponPartsMicro weaponParts={weaponParts} equippedWeaponId={equippedWeaponId} />

      <TargetPortraitRow targetIndices={targetIndices} killedTargetIndices={killedTargetIndices} />

      <ThresholdBar score={levelScore} threshold={threshold} />
    </View>
  );
}

const pillStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  basePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 50, 80, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(68, 136, 255, 0.5)',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRightWidth: 0,
    shadowColor: '#4488FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  baseLabel: {
    color: 'rgba(68, 170, 255, 0.7)',
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    marginRight: 2,
  },
  baseValue: {
    color: '#88CCFF',
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  operatorPill: {
    backgroundColor: 'rgba(40, 20, 40, 0.95)',
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderTopColor: 'rgba(255, 68, 68, 0.4)',
    borderBottomColor: 'rgba(68, 136, 255, 0.4)',
    paddingHorizontal: 5,
    paddingVertical: 4,
  },
  operatorText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 8,
    fontFamily: PIXEL_FONT,
  },
  multPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(80, 20, 20, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 68, 68, 0.5)',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderLeftWidth: 0,
    shadowColor: '#FF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  multValue: {
    color: '#FF6666',
    fontSize: 9,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
    textShadowColor: 'rgba(255, 68, 68, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});

const cardStyles = StyleSheet.create({
  loadoutRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  divider: {
    width: 1,
    height: CARD_H - 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginHorizontal: 2,
  },
  weaponCard: {
    width: WEAPON_CARD_W,
    height: WEAPON_CARD_H,
    borderRadius: 6,
    backgroundColor: 'rgba(20, 25, 40, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 215, 0, 0.4)',
    overflow: 'hidden',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  weaponCardInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 4,
  },
  weaponIcon: {
    width: 40,
    height: 24,
  },
  weaponName: {
    fontSize: 4,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 2,
    marginBottom: 1,
  },
  weaponClassBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    width: '100%',
    alignItems: 'center',
  },
  weaponClassText: {
    fontSize: 4,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    letterSpacing: 1,
  },
  itemCard: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 5,
    backgroundColor: 'rgba(20, 20, 35, 0.95)',
    borderWidth: 1.5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  itemCardTop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 2,
  },
  itemIcon: {
    width: 26,
    height: 26,
  },
  itemCardBottom: {
    paddingHorizontal: 2,
    paddingVertical: 2,
    alignItems: 'center',
  },
  itemName: {
    fontSize: 4,
    fontFamily: PIXEL_FONT,
    textAlign: 'center',
    lineHeight: 6,
  },
  itemEffectBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    borderRadius: 4,
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  itemEffectText: {
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    color: '#FFFFFF',
  },
  emptySlot: {
    width: EMPTY_SLOT_W,
    height: EMPTY_SLOT_H,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptySlotInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const dossierStyles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: Math.min(SCREEN_W * 0.9, 360),
    maxHeight: '80%',
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: GameColors.uiPanelBorder,
  },
  cardLabel: {
    color: GameColors.accentRed,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
  },
  cardBody: {
    flexGrow: 0,
  },
  cardBodyContent: {
    padding: 16,
    gap: 16,
  },
  targetEntry: {
    alignItems: 'center',
    gap: 6,
  },
  targetEntryKilled: {
    opacity: 0.5,
  },
  portraitContainer: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  portraitClip: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portraitFrame: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: GameColors.accentGold,
  },
  killedOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  killedX: {
    color: GameColors.accentRed,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
  },
  targetLabel: {
    color: GameColors.textSecondary,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
  },
  targetName: {
    color: GameColors.textPrimary,
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    textAlign: 'center',
  },
  targetNameKilled: {
    textDecorationLine: 'line-through',
    color: GameColors.textMuted,
  },
  cardFooter: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: GameColors.uiPanelBorder,
    alignItems: 'center',
  },
  footerText: {
    color: GameColors.textMuted,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    letterSpacing: 3,
  },
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(8, 8, 18, 0.85)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(60, 60, 100, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
    alignSelf: 'center',
    maxWidth: 420,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  topInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  levelBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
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
  bountySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    gap: 2,
  },
  bullet: {
    width: 7,
    height: 14,
    borderRadius: 3,
    backgroundColor: GameColors.accentGold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bulletSpent: {
    backgroundColor: 'rgba(100, 100, 100, 0.4)',
  },
  bulletInner: {
    width: 3,
    height: 8,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 215, 0, 0.6)',
  },
  bulletInnerSpent: {
    backgroundColor: 'rgba(80, 80, 80, 0.3)',
  },
  thresholdContainer: {
    gap: 2,
  },
  thresholdTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  thresholdFill: {
    height: '100%',
    borderRadius: 2,
  },
  thresholdLabels: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 4,
  },
  thresholdScore: {
    color: GameColors.cashGreen,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  thresholdTarget: {
    color: GameColors.textMuted,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  targetPortraitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  viewDossierHint: {
    marginLeft: 2,
    opacity: 0.5,
  },
});
