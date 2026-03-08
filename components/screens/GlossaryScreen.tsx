import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  ScrollView,
  Platform,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { CARD_ICON_MAP, ITEM_ICON_MAP, WEAPON_ICON_MAP } from '@/constants/iconMap';
import { useGameState } from '@/contexts/GameStateContext';
import {
  WEAPON_MOD_CATALOG,
  INTEL_CARD_CATALOG,
  CONTRACT_MODIFIER_CATALOG,
  DOSSIER_CATALOG,
  GUNSMITH_CARD_CATALOG,
  CARD_TYPE_COLORS,
  RARITY_COLORS,
  AnyCardDefinition,
  WeaponModDefinition,
  IntelCardDefinition,
  ContractModifierDefinition,
  DossierDefinition,
  GunsmithCardDefinition,
} from '@/engine/cardSystem';
import { ITEM_CATALOG, ItemDefinition } from '@/engine/itemSystem';
import { WEAPON_CATALOG, WeaponDefinition, WEAPON_CLASS_COLORS, WEAPON_CLASS_LABELS } from '@/engine/weaponSystem';

const { width: SCREEN_W } = Dimensions.get('window');
const GRID_CARD_SIZE = Math.min((SCREEN_W - 60) / 3, 110);

type TabKey = 'mods' | 'intel' | 'contracts' | 'dossiers' | 'gunsmith' | 'items' | 'weapons';

const TABS: { key: TabKey; label: string; color: string }[] = [
  { key: 'mods', label: 'MODS', color: CARD_TYPE_COLORS.weaponMod },
  { key: 'gunsmith', label: 'GUNSMITH', color: CARD_TYPE_COLORS.gunsmith },
  { key: 'intel', label: 'INTEL', color: CARD_TYPE_COLORS.intel },
  { key: 'contracts', label: 'CONTRACTS', color: CARD_TYPE_COLORS.contract },
  { key: 'dossiers', label: 'DOSSIERS', color: CARD_TYPE_COLORS.dossier },
  { key: 'items', label: 'ITEMS', color: '#44FF88' },
  { key: 'weapons', label: 'WEAPONS', color: GameColors.accentRed },
];

function CardGridItem({
  icon,
  name,
  discovered,
  color,
  index,
  onPress,
}: {
  icon: string;
  name: string;
  discovered: boolean;
  color: string;
  index: number;
  onPress: () => void;
}) {
  const iconSource = CARD_ICON_MAP[icon] ?? ITEM_ICON_MAP[icon] ?? WEAPON_ICON_MAP[icon];

  return (
    <Animated.View entering={FadeInDown.delay(50 + index * 30).duration(300)}>
      <TouchableOpacity
        style={[
          gStyles.gridCard,
          { borderColor: discovered ? color : 'rgba(255,255,255,0.1)' },
        ]}
        onPress={onPress}
        activeOpacity={0.7}
        disabled={!discovered}
      >
        {discovered ? (
          <>
            {iconSource ? (
              <Image source={iconSource} style={gStyles.gridIcon} resizeMode="contain" />
            ) : (
              <View style={[gStyles.gridIconPlaceholder, { borderColor: color }]}>
                <Ionicons name="help" size={20} color={color} />
              </View>
            )}
            <Text style={gStyles.gridName} numberOfLines={2}>{name}</Text>
          </>
        ) : (
          <>
            <View style={gStyles.lockedIconContainer}>
              <Ionicons name="lock-closed" size={24} color="rgba(255,255,255,0.15)" />
            </View>
            <Text style={gStyles.lockedName}>???</Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

function DetailModal({
  visible,
  onClose,
  card,
  discovered,
}: {
  visible: boolean;
  onClose: () => void;
  card: { name: string; description: string; icon: string; color: string; details: string[] } | null;
  discovered: boolean;
}) {
  if (!card) return null;
  const iconSource = CARD_ICON_MAP[card.icon] ?? ITEM_ICON_MAP[card.icon] ?? WEAPON_ICON_MAP[card.icon];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={dStyles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={[dStyles.modal, { borderColor: card.color }]} activeOpacity={1}>
          {iconSource && (
            <Image source={iconSource} style={dStyles.icon} resizeMode="contain" />
          )}
          <Text style={[dStyles.name, { color: card.color }]}>{discovered ? card.name : '???'}</Text>
          <Text style={dStyles.description}>{discovered ? card.description : 'Not yet discovered'}</Text>
          {discovered && card.details.length > 0 && (
            <View style={dStyles.detailsContainer}>
              {card.details.map((detail, i) => (
                <Text key={i} style={[dStyles.detailText, { color: card.color }]}>{detail}</Text>
              ))}
            </View>
          )}
          <TouchableOpacity style={dStyles.closeButton} onPress={onClose}>
            <Text style={dStyles.closeText}>CLOSE</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

function getModDetails(mod: WeaponModDefinition): string[] {
  const details: string[] = [];
  if (mod.effect.flatMult) details.push(`+${mod.effect.flatMult}x MULT`);
  if (mod.effect.conditionalMult) details.push(`+${mod.effect.conditionalMult.value}x on ${mod.effect.conditionalMult.condition}`);
  if (mod.effect.noCollateralDouble) details.push('Doubles No Collateral bonus');
  if (mod.effect.swayReduction) details.push(`-${Math.round(mod.effect.swayReduction * 100)}% sway`);
  if (mod.effect.maxZoomBonus) details.push(`+${mod.effect.maxZoomBonus} zoom`);
  if (mod.effect.targetHighlight) details.push(`${mod.effect.targetHighlight}s target highlight`);
  details.push(`Cost: $${mod.cost}`);
  details.push(`Rarity: ${mod.rarity.toUpperCase()}`);
  return details;
}

function getIntelDetails(intel: IntelCardDefinition): string[] {
  return [
    `Upgrades: ${intel.performanceType}`,
    `Levels: ${intel.baseBonusValues.map(v => `${v}x`).join(' → ')}`,
    `Cost: $${intel.cost}`,
  ];
}

function getContractDetails(contract: ContractModifierDefinition): string[] {
  const effectMap: Record<string, string> = {
    highValue: '2x base cash for next bounty',
    timePressure: 'Half time limit, +1.5x mult',
    phantomRound: '+2 bullets (dont count for efficiency)',
    markedMan: 'Target highlighted entire bounty',
    doubleNothing: '2x reward if kill, $0 if miss',
    ghostProtocol: 'No Collateral bonus guaranteed',
  };
  return [effectMap[contract.effectType] ?? '', `Cost: $${contract.cost}`];
}

function getDossierDetails(dossier: DossierDefinition): string[] {
  const effectMap: Record<string, string> = {
    doubleAgent: 'Duplicate a random weapon mod',
    burnNotice: 'Destroy a mod, gain +1.0x permanent mult',
    deepCover: '+30s time for next 3 bounties',
    bloodOath: '-1 item slot, +0.5x permanent mult',
    insideJob: 'Next level threshold reduced 30%',
  };
  return [effectMap[dossier.effectType] ?? '', `Cost: $${dossier.cost}`];
}

export default function GlossaryScreen() {
  const { closeGlossary, discoveredCards } = useGameState();
  const [activeTab, setActiveTab] = useState<TabKey>('mods');
  const [selectedCard, setSelectedCard] = useState<{
    name: string; description: string; icon: string; color: string; details: string[];
  } | null>(null);
  const [selectedDiscovered, setSelectedDiscovered] = useState(false);

  const discoveredSet = new Set(discoveredCards);

  const allItemIds = ITEM_CATALOG.map(i => i.id);
  const allWeaponIds = WEAPON_CATALOG.map(w => w.id);

  const getCounts = (ids: string[]) => {
    const total = ids.length;
    const found = ids.filter(id => discoveredSet.has(id)).length;
    return { total, found };
  };

  const modCounts = getCounts(WEAPON_MOD_CATALOG.map(m => m.id));
  const gunsmithCounts = getCounts(GUNSMITH_CARD_CATALOG.map(g => g.id));
  const intelCounts = getCounts(INTEL_CARD_CATALOG.map(i => i.id));
  const contractCounts = getCounts(CONTRACT_MODIFIER_CATALOG.map(c => c.id));
  const dossierCounts = getCounts(DOSSIER_CATALOG.map(d => d.id));
  const itemCounts = getCounts(allItemIds);
  const weaponCounts = getCounts(allWeaponIds);

  const countMap: Record<TabKey, { found: number; total: number }> = {
    mods: modCounts,
    gunsmith: gunsmithCounts,
    intel: intelCounts,
    contracts: contractCounts,
    dossiers: dossierCounts,
    items: itemCounts,
    weapons: weaponCounts,
  };

  const handleCardPress = (name: string, description: string, icon: string, color: string, details: string[], discovered: boolean) => {
    if (!discovered) return;
    setSelectedCard({ name, description, icon, color, details });
    setSelectedDiscovered(discovered);
  };

  const topInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[gStyles.container, { paddingTop: topInset }]}>
      <Animated.View entering={FadeIn.duration(400)} style={gStyles.header}>
        <TouchableOpacity style={gStyles.backButton} onPress={closeGlossary}>
          <Ionicons name="arrow-back" size={22} color={GameColors.textPrimary} />
        </TouchableOpacity>
        <Text style={gStyles.title}>GLOSSARY</Text>
        <View style={gStyles.headerSpacer} />
      </Animated.View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={gStyles.tabBar}
        contentContainerStyle={gStyles.tabBarContent}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const counts = countMap[tab.key];
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                gStyles.tab,
                isActive && { borderBottomColor: tab.color, borderBottomWidth: 2 },
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[gStyles.tabLabel, isActive && { color: tab.color }]}>
                {tab.label}
              </Text>
              <Text style={[gStyles.tabCount, { color: tab.color }]}>
                {counts.found}/{counts.total}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        style={gStyles.gridScroll}
        contentContainerStyle={gStyles.gridContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={gStyles.grid}>
          {activeTab === 'mods' && WEAPON_MOD_CATALOG.map((mod, i) => (
            <CardGridItem
              key={mod.id}
              icon={mod.icon}
              name={mod.name}
              discovered={discoveredSet.has(mod.id)}
              color={CARD_TYPE_COLORS.weaponMod}
              index={i}
              onPress={() => handleCardPress(mod.name, mod.description, mod.icon, CARD_TYPE_COLORS.weaponMod, getModDetails(mod), discoveredSet.has(mod.id))}
            />
          ))}
          {activeTab === 'gunsmith' && GUNSMITH_CARD_CATALOG.map((gs, i) => (
            <CardGridItem
              key={gs.id}
              icon={gs.icon}
              name={gs.name}
              discovered={discoveredSet.has(gs.id)}
              color={CARD_TYPE_COLORS.gunsmith}
              index={i}
              onPress={() => handleCardPress(gs.name, gs.description, gs.icon, CARD_TYPE_COLORS.gunsmith, [
                gs.effectLabel,
                `Rarity: ${gs.rarity.toUpperCase()}`,
                `Cost: $${gs.cost}`,
              ], discoveredSet.has(gs.id))}
            />
          ))}
          {activeTab === 'intel' && INTEL_CARD_CATALOG.map((intel, i) => (
            <CardGridItem
              key={intel.id}
              icon={intel.icon}
              name={intel.name}
              discovered={discoveredSet.has(intel.id)}
              color={CARD_TYPE_COLORS.intel}
              index={i}
              onPress={() => handleCardPress(intel.name, intel.description, intel.icon, CARD_TYPE_COLORS.intel, getIntelDetails(intel), discoveredSet.has(intel.id))}
            />
          ))}
          {activeTab === 'contracts' && CONTRACT_MODIFIER_CATALOG.map((contract, i) => (
            <CardGridItem
              key={contract.id}
              icon={contract.icon}
              name={contract.name}
              discovered={discoveredSet.has(contract.id)}
              color={CARD_TYPE_COLORS.contract}
              index={i}
              onPress={() => handleCardPress(contract.name, contract.description, contract.icon, CARD_TYPE_COLORS.contract, getContractDetails(contract), discoveredSet.has(contract.id))}
            />
          ))}
          {activeTab === 'dossiers' && DOSSIER_CATALOG.map((dossier, i) => (
            <CardGridItem
              key={dossier.id}
              icon={dossier.icon}
              name={dossier.name}
              discovered={discoveredSet.has(dossier.id)}
              color={CARD_TYPE_COLORS.dossier}
              index={i}
              onPress={() => handleCardPress(dossier.name, dossier.description, dossier.icon, CARD_TYPE_COLORS.dossier, getDossierDetails(dossier), discoveredSet.has(dossier.id))}
            />
          ))}
          {activeTab === 'items' && ITEM_CATALOG.map((item, i) => (
            <CardGridItem
              key={item.id}
              icon={item.icon}
              name={item.name}
              discovered={discoveredSet.has(item.id)}
              color="#44FF88"
              index={i}
              onPress={() => handleCardPress(item.name, item.description, item.icon, '#44FF88', [`Cost: $${item.cost}`, `Type: ${item.category}`], discoveredSet.has(item.id))}
            />
          ))}
          {activeTab === 'weapons' && WEAPON_CATALOG.map((weapon, i) => (
            <CardGridItem
              key={weapon.id}
              icon={weapon.icon}
              name={weapon.name}
              discovered={discoveredSet.has(weapon.id)}
              color={WEAPON_CLASS_COLORS[weapon.weaponClass]}
              index={i}
              onPress={() => handleCardPress(weapon.name, weapon.description, weapon.icon, WEAPON_CLASS_COLORS[weapon.weaponClass], [
                `Class: ${WEAPON_CLASS_LABELS[weapon.weaponClass]}`,
                `Tier: ${weapon.tier}`,
                `Cost: $${weapon.cost}`,
                `Score: ${weapon.stats.scoreMultiplier}x`,
              ], discoveredSet.has(weapon.id))}
            />
          ))}
        </View>
      </ScrollView>

      <DetailModal
        visible={!!selectedCard}
        onClose={() => setSelectedCard(null)}
        card={selectedCard}
        discovered={selectedDiscovered}
      />

      <View style={gStyles.bottomPadding} />
    </View>
  );
}

const gStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontFamily: PIXEL_FONT,
    color: GameColors.accentGold,
    letterSpacing: 4,
  },
  headerSpacer: {
    width: 40,
  },
  tabBar: {
    maxHeight: 44,
  },
  tabBarContent: {
    paddingHorizontal: 12,
    gap: 4,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
  tabCount: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    marginTop: 2,
  },
  gridScroll: {
    flex: 1,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 60,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  gridCard: {
    width: GRID_CARD_SIZE,
    height: GRID_CARD_SIZE + 20,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  gridIcon: {
    width: 40,
    height: 40,
    marginBottom: 6,
  },
  gridIconPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  gridName: {
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    color: GameColors.textPrimary,
    textAlign: 'center',
    lineHeight: 11,
  },
  lockedIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  lockedName: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: 'rgba(255,255,255,0.15)',
    textAlign: 'center',
  },
  bottomPadding: {
    height: Platform.OS === 'web' ? 34 : 0,
  },
});

const dStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 16,
    borderWidth: 2,
    padding: 24,
    width: SCREEN_W * 0.8,
    maxWidth: 320,
    alignItems: 'center',
  },
  icon: {
    width: 64,
    height: 64,
    marginBottom: 12,
  },
  name: {
    fontSize: 11,
    fontFamily: PIXEL_FONT,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
    marginBottom: 12,
  },
  detailsContainer: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: GameColors.uiPanelBorder,
    paddingTop: 10,
    gap: 4,
  },
  detailText: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    textAlign: 'center',
  },
  closeButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
  },
  closeText: {
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    letterSpacing: 2,
  },
});
