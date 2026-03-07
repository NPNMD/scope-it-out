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

  if (!currentBountyResult) return null;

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
            <Text style={styles.bountyLabel}>
              Bounty {currentBountyIndex + 1} of {totalBounties}
            </Text>
          </Animated.View>

          <Animated.View style={[styles.card, detailsAnimStyle]}>
            {targetKilled && (
              <View style={styles.scoreSection}>
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>Base</Text>
                  <Text style={styles.scoreValueWhite}>
                    ${(currentBountyResult.adjustedBaseCash + currentBountyResult.flatCashBonus).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>Multiplier</Text>
                  <Text style={styles.scoreValueRed}>x{currentBountyResult.totalMult.toFixed(1)}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.scoreRow}>
                  <Text style={styles.totalLabel}>Bounty Score</Text>
                  <Text style={styles.totalValue}>${currentBountyResult.bountyScore.toLocaleString()}</Text>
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
    fontSize: 20,
    fontWeight: '800' as const,
    letterSpacing: 2,
    marginBottom: 4,
  },
  bountyLabel: {
    color: GameColors.textMuted,
    fontSize: 12,
    fontWeight: '600' as const,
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
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  scoreLabel: {
    color: GameColors.textSecondary,
    fontSize: 14,
    fontWeight: '500' as const,
  },
  scoreValueWhite: {
    color: GameColors.textPrimary,
    fontSize: 16,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums' as const],
  },
  scoreValueRed: {
    color: '#FF4444',
    fontSize: 16,
    fontWeight: '800' as const,
    fontVariant: ['tabular-nums' as const],
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 6,
  },
  totalLabel: {
    color: GameColors.cashGreen,
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  totalValue: {
    color: GameColors.cashGreen,
    fontSize: 22,
    fontWeight: '900' as const,
    fontVariant: ['tabular-nums' as const],
  },
  bonusSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51, 51, 85, 0.5)',
  },
  bonusHeader: {
    color: GameColors.accentGold,
    fontSize: 10,
    fontWeight: '700' as const,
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
    fontSize: 12,
    fontWeight: '500' as const,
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
    fontSize: 10,
    fontWeight: '700' as const,
    letterSpacing: 2,
  },
  progressNumbers: {
    color: GameColors.textSecondary,
    fontSize: 12,
    fontWeight: '600' as const,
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
    fontSize: 11,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
  },
  remainingText: {
    color: GameColors.textMuted,
    fontSize: 11,
    fontWeight: '500' as const,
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
    fontSize: 9,
    fontWeight: '800' as const,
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
    fontSize: 20,
    fontWeight: '900' as const,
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
    fontSize: 20,
    fontWeight: '900' as const,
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
    fontSize: 15,
    fontWeight: '800' as const,
    letterSpacing: 1,
  },
});
