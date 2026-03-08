import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { useGameState } from '@/contexts/GameStateContext';
import ScorePopup from '@/components/hud/ScorePopup';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_W = Math.min(SCREEN_W - 48, 360);

export default function BountyResultScreen() {
  const {
    currentBountyResult,
    levelScore,
    levelConfig,
    bountiesRemaining,
    currentBountyIndex,
    totalBounties,
    nextBounty,
    proceedFromLevelResult,
  } = useGameState();

  const [showScorePopup, setShowScorePopup] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  const detailsOpacity = useSharedValue(0);
  const detailsTranslateY = useSharedValue(30);
  const progressWidth = useSharedValue(0);
  const progressGlow = useSharedValue(0);
  const buttonOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(0.8);
  const outcomeScale = useSharedValue(0.5);
  const outcomeOpacity = useSharedValue(0);

  const threshold = levelConfig?.threshold ?? 1;
  const progress = Math.min(levelScore / threshold, 1);
  const thresholdMet = levelScore >= threshold;
  const allBountiesUsed = bountiesRemaining <= 0;
  const targetKilled = currentBountyResult?.bountyScore !== undefined && currentBountyResult.bountyScore > 0;

  const isLevelComplete = allBountiesUsed && thresholdMet;
  const isLevelFailed = allBountiesUsed && !thresholdMet;
  const hasMoreBounties = bountiesRemaining > 0;

  useEffect(() => {
    if (showDetails) {
      outcomeOpacity.value = withTiming(1, { duration: 300 });
      outcomeScale.value = withSpring(1, { damping: 10, stiffness: 200 });

      detailsOpacity.value = withDelay(150, withTiming(1, { duration: 400 }));
      detailsTranslateY.value = withDelay(150, withSpring(0, { damping: 14, stiffness: 180 }));

      progressWidth.value = withDelay(400, withTiming(progress, { duration: 800, easing: Easing.out(Easing.cubic) }));

      if (thresholdMet) {
        progressGlow.value = withDelay(1200, withSequence(
          withTiming(1, { duration: 300 }),
          withTiming(0.5, { duration: 300 }),
          withTiming(1, { duration: 300 }),
        ));
      }

      buttonOpacity.value = withDelay(800, withTiming(1, { duration: 350 }));
      buttonScale.value = withDelay(800, withSpring(1, { damping: 12, stiffness: 200 }));
    }
  }, [showDetails]);

  const handleScorePopupComplete = () => {
    setShowScorePopup(false);
    setShowDetails(true);
  };

  const handleNext = () => {
    if (isLevelComplete || isLevelFailed) {
      proceedFromLevelResult();
    } else {
      nextBounty();
    }
  };

  const outcomeAnimStyle = useAnimatedStyle(() => ({
    opacity: outcomeOpacity.value,
    transform: [{ scale: outcomeScale.value }],
  }));

  const detailsAnimStyle = useAnimatedStyle(() => ({
    opacity: detailsOpacity.value,
    transform: [{ translateY: detailsTranslateY.value }],
  }));

  const progressBarAnimStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%` as any,
  }));

  const progressGlowStyle = useAnimatedStyle(() => ({
    opacity: progressGlow.value,
  }));

  const buttonAnimStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [{ scale: buttonScale.value }],
  }));

  const headshotScale = useSharedValue(0);
  const headshotGlow = useSharedValue(0);
  const headshotRotate = useSharedValue(-10);

  useEffect(() => {
    if (showDetails && currentBountyResult?.isHeadshot) {
      headshotScale.value = withDelay(200, withSequence(
        withSpring(1.3, { damping: 6, stiffness: 300 }),
        withSpring(1, { damping: 10 })
      ));
      headshotRotate.value = withDelay(200, withSequence(
        withTiming(3, { duration: 100 }),
        withTiming(-3, { duration: 100 }),
        withTiming(0, { duration: 150 })
      ));
      headshotGlow.value = withDelay(300, withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0.4, { duration: 300 }),
        withTiming(0.8, { duration: 300 }),
      ));
    }
  }, [showDetails]);

  const headshotAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: headshotScale.value },
      { rotate: `${headshotRotate.value}deg` },
    ],
    opacity: headshotScale.value > 0 ? 1 : 0,
  }));

  const headshotGlowStyle = useAnimatedStyle(() => ({
    opacity: headshotGlow.value,
  }));

  if (!currentBountyResult) return null;

  const isHeadshot = currentBountyResult?.isHeadshot ?? false;
  const outcomeText = targetKilled ? 'TARGET ELIMINATED' : 'TARGET ESCAPED';
  const outcomeColor = targetKilled ? GameColors.cashGreen : GameColors.accentRed;
  const outcomeIcon = targetKilled ? 'checkmark-circle' : 'close-circle';

  let actionText = 'NEXT BOUNTY';
  let actionColor = GameColors.accentBlue;
  let actionIcon = 'arrow-forward';

  if (isLevelComplete) {
    actionText = 'LEVEL COMPLETE';
    actionColor = GameColors.cashGreen;
    actionIcon = 'trophy';
  } else if (isLevelFailed) {
    actionText = 'CONTINUE';
    actionColor = GameColors.accentRed;
    actionIcon = 'arrow-forward';
  } else if (thresholdMet && hasMoreBounties) {
    actionText = 'NEXT BOUNTY';
    actionColor = GameColors.cashGreen;
    actionIcon = 'arrow-forward';
  }

  return (
    <View style={styles.container}>
      {showScorePopup && targetKilled && (
        <ScorePopup
          baseCash={currentBountyResult.adjustedBaseCash + currentBountyResult.flatCashBonus}
          multiplier={currentBountyResult.totalMult}
          visible={true}
          mode="full"
          runningTotal={levelScore}
          onComplete={handleScorePopupComplete}
        />
      )}

      {showScorePopup && !targetKilled && (
        <ScorePopup
          baseCash={0}
          multiplier={0}
          visible={true}
          mode="full"
          onComplete={handleScorePopupComplete}
        />
      )}

      {showDetails && (
        <View style={styles.detailsContainer}>
          <Animated.View style={[styles.outcomeSection, outcomeAnimStyle]}>
            <View style={[styles.outcomeBadge, { borderColor: outcomeColor }]}>
              <Ionicons name={outcomeIcon as any} size={36} color={outcomeColor} />
            </View>
            <Text style={[styles.outcomeText, { color: outcomeColor }]}>{outcomeText}</Text>
            {isHeadshot && (
              <Animated.View style={[styles.headshotBadge, headshotAnimStyle]}>
                <Animated.View style={[styles.headshotGlow, headshotGlowStyle]} />
                <MaterialCommunityIcons name="crosshairs-gps" size={16} color="#FF2244" />
                <Text style={styles.headshotText}>HEADSHOT</Text>
              </Animated.View>
            )}
            <Text style={styles.bountyLabel}>
              Bounty {currentBountyIndex + 1} of {totalBounties}
            </Text>
          </Animated.View>

          <Animated.View style={[styles.card, detailsAnimStyle]}>
            {targetKilled && (
              <View style={styles.scoreSection}>
                <View style={styles.chipEquationRow}>
                  <View style={styles.chipBase}>
                    <Text style={styles.chipLabel}>BASE</Text>
                    <Text style={styles.chipBaseValue}>
                      ${(currentBountyResult.adjustedBaseCash + currentBountyResult.flatCashBonus).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.chipOperator}>
                    <Text style={styles.chipOperatorText}>×</Text>
                  </View>
                  <View style={styles.chipMult}>
                    <Text style={[styles.chipLabel, { color: '#FF4466' }]}>MULT</Text>
                    <Text style={styles.chipMultValue}>{currentBountyResult.totalMult.toFixed(1)}</Text>
                  </View>
                </View>

                {(currentBountyResult.performanceMult > 0 || currentBountyResult.itemMult > 0 || currentBountyResult.consumableMult > 0) && (
                  <View style={styles.multBreakdownRow}>
                    <View style={styles.multBreakdownItem}>
                      <Text style={styles.multBreakdownLabel}>BASE</Text>
                      <Text style={styles.multBreakdownValue}>1.0x</Text>
                    </View>
                    {currentBountyResult.performanceMult > 0 && (
                      <View style={styles.multBreakdownItem}>
                        <Text style={styles.multBreakdownLabel}>PERF</Text>
                        <Text style={[styles.multBreakdownValue, { color: GameColors.accentGold }]}>
                          +{currentBountyResult.performanceMult.toFixed(1)}x
                        </Text>
                      </View>
                    )}
                    {currentBountyResult.itemMult > 0 && (
                      <View style={styles.multBreakdownItem}>
                        <Text style={styles.multBreakdownLabel}>ITEMS</Text>
                        <Text style={[styles.multBreakdownValue, { color: '#FF4466' }]}>
                          +{currentBountyResult.itemMult.toFixed(1)}x
                        </Text>
                      </View>
                    )}
                    {currentBountyResult.consumableMult > 0 && (
                      <View style={styles.multBreakdownItem}>
                        <Text style={styles.multBreakdownLabel}>CONS</Text>
                        <Text style={[styles.multBreakdownValue, { color: GameColors.breathFull }]}>
                          +{currentBountyResult.consumableMult.toFixed(1)}x
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.divider} />
                <View style={styles.chipTotal}>
                  <Text style={[styles.chipLabel, { color: GameColors.cashGreen }]}>BOUNTY SCORE</Text>
                  <Text style={styles.chipTotalValue}>${currentBountyResult.bountyScore.toLocaleString()}</Text>
                </View>
              </View>
            )}

            {currentBountyResult.bonuses.length > 0 && targetKilled && (
              <View style={styles.bonusSection}>
                <Text style={styles.bonusHeader}>BONUSES</Text>
                {currentBountyResult.bonuses.map((bonus, idx) => (
                  <View key={idx} style={styles.bonusRow}>
                    <MaterialCommunityIcons name="star-four-points" size={10} color={GameColors.accentGold} />
                    <Text style={styles.bonusText}>{bonus}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>LEVEL PROGRESS</Text>
                <Text style={styles.progressNumbers}>
                  {levelScore.toLocaleString()} / {threshold.toLocaleString()}
                </Text>
              </View>
              <View style={styles.progressBarBg}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    progressBarAnimStyle,
                    { backgroundColor: thresholdMet ? GameColors.cashGreen : GameColors.accentBlue },
                  ]}
                />
                {thresholdMet && (
                  <Animated.View style={[styles.progressBarGlow, progressGlowStyle]} />
                )}
              </View>
              <View style={styles.progressFooter}>
                <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
                {thresholdMet && (
                  <View style={styles.thresholdBadge}>
                    <Ionicons name="checkmark" size={10} color={GameColors.background} />
                    <Text style={styles.thresholdBadgeText}>THRESHOLD MET</Text>
                  </View>
                )}
                {!thresholdMet && hasMoreBounties && (
                  <Text style={styles.remainingText}>
                    {bountiesRemaining} {bountiesRemaining === 1 ? 'bounty' : 'bounties'} remaining
                  </Text>
                )}
              </View>
            </View>
          </Animated.View>

          {isLevelComplete && (
            <Animated.View style={[styles.celebrationBanner, outcomeAnimStyle]}>
              <Ionicons name="trophy" size={20} color={GameColors.accentGold} />
              <Text style={styles.celebrationText}>LEVEL COMPLETE</Text>
              <Ionicons name="trophy" size={20} color={GameColors.accentGold} />
            </Animated.View>
          )}

          {isLevelFailed && (
            <Animated.View style={[styles.failBanner, outcomeAnimStyle]}>
              <Ionicons name="alert-circle" size={20} color={GameColors.accentRed} />
              <Text style={styles.failText}>LEVEL FAILED</Text>
            </Animated.View>
          )}

          <Animated.View style={[styles.buttonContainer, buttonAnimStyle]}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: actionColor }]}
              onPress={handleNext}
              activeOpacity={0.8}
              testID="bounty-result-next"
            >
              <Ionicons name={actionIcon as any} size={20} color={GameColors.background} />
              <Text style={styles.actionButtonText}>{actionText}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  outcomeSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  outcomeBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    marginBottom: 12,
  },
  outcomeText: {
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
    marginBottom: 4,
  },
  headshotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 34, 68, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 34, 68, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
    marginTop: 6,
    marginBottom: 4,
    overflow: 'hidden',
  },
  headshotGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 34, 68, 0.15)',
    borderRadius: 14,
  },
  headshotText: {
    color: '#FF2244',
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    letterSpacing: 3,
  },
  bountyLabel: {
    color: GameColors.textMuted,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    letterSpacing: 1,
  },
  card: {
    width: CARD_W,
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    overflow: 'hidden',
    marginBottom: 20,
  },
  scoreSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51, 51, 85, 0.5)',
    alignItems: 'center',
  },
  chipEquationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  chipBase: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(30, 30, 60, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(100, 100, 180, 0.4)',
  },
  chipMult: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(60, 15, 15, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 68, 68, 0.5)',
  },
  chipOperator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipOperatorText: {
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
  chipBaseValue: {
    color: GameColors.textPrimary,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  chipMultValue: {
    color: '#FF4466',
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  multBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  multBreakdownItem: {
    alignItems: 'center',
    gap: 1,
  },
  multBreakdownLabel: {
    fontSize: 5,
    fontFamily: PIXEL_FONT,
    color: GameColors.textMuted,
    letterSpacing: 1,
  },
  multBreakdownValue: {
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    color: GameColors.textSecondary,
    fontVariant: ['tabular-nums' as const],
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 6,
    width: '100%',
  },
  chipTotal: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 40, 20, 0.6)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 255, 136, 0.3)',
  },
  chipTotalValue: {
    color: GameColors.cashGreen,
    fontSize: 16,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  bonusSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51, 51, 85, 0.5)',
  },
  bonusHeader: {
    color: GameColors.accentGold,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
    marginBottom: 8,
  },
  bonusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  bonusText: {
    color: GameColors.textSecondary,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
  },
  progressSection: {
    padding: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    color: GameColors.textMuted,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    letterSpacing: 2,
  },
  progressNumbers: {
    color: GameColors.textSecondary,
    fontSize: 8,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  progressBarBg: {
    width: '100%',
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 5,
    overflow: 'hidden',
    position: 'relative',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
    minWidth: 4,
  },
  progressBarGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 255, 136, 0.3)',
    borderRadius: 5,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  progressPercent: {
    color: GameColors.textMuted,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums' as const],
  },
  remainingText: {
    color: GameColors.textMuted,
    fontSize: 7,
    fontFamily: PIXEL_FONT,
  },
  thresholdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: GameColors.cashGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  thresholdBadgeText: {
    color: GameColors.background,
    fontSize: 6,
    fontFamily: PIXEL_FONT,
    letterSpacing: 1,
  },
  celebrationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  celebrationText: {
    color: GameColors.accentGold,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    letterSpacing: 3,
  },
  failBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  failText: {
    color: GameColors.accentRed,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    letterSpacing: 3,
  },
  buttonContainer: {
    width: CARD_W,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 10,
  },
  actionButtonText: {
    color: GameColors.background,
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    letterSpacing: 1,
  },
});
