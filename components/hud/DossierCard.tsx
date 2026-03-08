import React, { useState } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
  Pressable,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTargetAsset, TARGET_NAMES } from '@/engine/assetRegistry';
import { GameColors } from '@/constants/colors';

interface DossierCardProps {
  targetIndex: number;
}

const THUMBNAIL_SIZE = 56;
const SPRITE_SIZE = 96;
const SHEET_COLS = 5;
const SHEET_ROWS = 4;
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default function DossierCard({ targetIndex }: DossierCardProps) {
  const [expanded, setExpanded] = useState(false);

  const imageSource = getTargetAsset(targetIndex);
  const name = TARGET_NAMES[targetIndex] ?? 'Unknown';

  if (!imageSource) return null;

  return (
    <>
      <TouchableOpacity
        style={styles.thumbnail}
        onPress={() => setExpanded(true)}
        activeOpacity={0.8}
        testID="dossier-thumbnail"
      >
        <View style={styles.spriteClipThumb}>
          <Image
            source={imageSource as any}
            style={{
              width: THUMBNAIL_SIZE * SHEET_COLS,
              height: THUMBNAIL_SIZE * SHEET_ROWS,
            }}
            resizeMode="stretch"
          />
        </View>
        <View style={styles.thumbnailBorder} />
        <View style={styles.thumbnailPulse} />
      </TouchableOpacity>

      <Modal
        visible={expanded}
        transparent
        animationType="fade"
        onRequestClose={() => setExpanded(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setExpanded(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>TARGET DOSSIER</Text>
              <TouchableOpacity onPress={() => setExpanded(false)} testID="dossier-close">
                <Ionicons name="close" size={24} color={GameColors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.portraitContainer}>
                <View style={styles.spriteClipPortrait}>
                  <Image
                    source={imageSource as any}
                    style={{
                      width: 140 * SHEET_COLS,
                      height: 140 * SHEET_ROWS,
                    }}
                    resizeMode="stretch"
                  />
                </View>
                <View style={styles.portraitFrame} />
              </View>

              <View style={styles.infoSection}>
                <Text style={styles.targetName}>{name}</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.footerText}>CONFIDENTIAL</Text>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  spriteClipThumb: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    overflow: 'hidden',
  },
  spriteClipPortrait: {
    width: 140,
    height: 140,
    overflow: 'hidden',
  },
  thumbnailBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: GameColors.accentGold,
  },
  thumbnailPulse: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: GameColors.accentRed,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: Math.min(SCREEN_W * 0.85, 340),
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
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 2,
  },
  cardBody: {
    padding: 16,
    alignItems: 'center',
  },
  portraitContainer: {
    width: 140,
    height: 140,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
    position: 'relative',
  },
  portraitFrame: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: GameColors.accentGold,
  },
  infoSection: {
    width: '100%',
  },
  targetName: {
    color: GameColors.textPrimary,
    fontSize: 20,
    fontWeight: '700' as const,
    textAlign: 'center',
    marginBottom: 8,
  },
  cardFooter: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: GameColors.uiPanelBorder,
    alignItems: 'center',
  },
  footerText: {
    color: GameColors.textMuted,
    fontSize: 9,
    fontWeight: '600' as const,
    letterSpacing: 3,
  },
});
