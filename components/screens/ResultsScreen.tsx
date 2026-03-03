import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { GameColors } from '@/constants/colors';
import { useGameState } from '@/contexts/GameStateContext';
import { MAX_FAILURES, Rating } from '@/engine/contractManager';

const { width: SCREEN_W } = Dimensions.get('window');

const RATING_COLORS: Record<Rating, string> = {
  S: '#FFD700',
  A: '#00FF88',
  B: '#2288FF',
  C: '#FFAA00',
  F: '#FF2244',
};

const RATING_LABELS: Record<Rating, string> = {
  S: 'FLAWLESS',
  A: 'EXCELLENT',
  B: 'GOOD',
  C: 'ADEQUATE',
  F: 'FAILURE',
};

export default function ResultsScreen() {
  const { contractResult, failCount, nextContract, returnToMenu } = useGameState();

  if (!contractResult) return null;

  const {
    targetKilled,
    targetEscaped,
    timeExpired,
    timeElapsed,
    shotsFired,
    civiliansKilled,
    scoreEarned,
    rating,
  } = contractResult;

  const outcomeText = targetKilled
    ? 'TARGET ELIMINATED'
    : targetEscaped
    ? 'TARGET ESCAPED'
    : 'TIME EXPIRED';

  const outcomeColor = targetKilled ? GameColors.cashGreen : GameColors.accentRed;
  const outcomeIcon = targetKilled ? 'checkmark-circle' : targetEscaped ? 'exit-outline' : 'timer-outline';

  const accuracy = shotsFired > 0
    ? Math.round((targetKilled ? 1 : 0) / shotsFired * 100)
    : 0;

  const canContinue = targetKilled || failCount < MAX_FAILURES;

  const ratingColor = RATING_COLORS[rating];

  const minutes = Math.floor(timeElapsed / 60);
  const seconds = Math.floor(timeElapsed % 60);
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <View style={styles.statusLine}>
          <View style={[styles.statusDot, { backgroundColor: outcomeColor }]} />
          <Text style={[styles.statusLabel, { color: outcomeColor }]}>MISSION REPORT</Text>
          <View style={[styles.statusDot, { backgroundColor: outcomeColor }]} />
        </View>

        <Ionicons name={outcomeIcon as any} size={48} color={outcomeColor} style={styles.outcomeIcon} />
        <Text style={[styles.outcomeText, { color: outcomeColor }]}>{outcomeText}</Text>
      </View>

      <View style={styles.ratingContainer}>
        <Text style={styles.ratingLabel}>RATING</Text>
        <View style={[styles.ratingBadge, { borderColor: ratingColor }]}>
          <Text style={[styles.ratingText, { color: ratingColor }]}>{rating}</Text>
        </View>
        <Text style={[styles.ratingDesc, { color: ratingColor }]}>{RATING_LABELS[rating]}</Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statsHeader}>
          <Text style={styles.statsHeaderText}>OPERATION STATISTICS</Text>
        </View>

        <StatRow
          icon="time-outline"
          label="Time Elapsed"
          value={timeStr}
        />
        <StatRow
          icon="locate-outline"
          label="Shots Fired"
          value={shotsFired.toString()}
        />
        <StatRow
          icon="analytics-outline"
          label="Accuracy"
          value={`${accuracy}%`}
          valueColor={accuracy >= 100 ? GameColors.cashGreen : GameColors.textPrimary}
        />
        <StatRow
          icon="people-outline"
          label="Civilian Casualties"
          value={civiliansKilled.toString()}
          valueColor={civiliansKilled > 0 ? GameColors.accentRed : GameColors.cashGreen}
        />

        <View style={styles.scoreDivider} />

        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>SCORE EARNED</Text>
          <Text style={styles.scoreValue}>+{scoreEarned.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        {canContinue && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={nextContract}
            activeOpacity={0.8}
            testID="results-next"
          >
            <Ionicons name="arrow-forward" size={22} color={GameColors.background} />
            <Text style={styles.primaryButtonText}>NEXT CONTRACT</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={returnToMenu}
          activeOpacity={0.8}
          testID="results-menu"
        >
          <Ionicons name="home-outline" size={20} color={GameColors.textSecondary} />
          <Text style={styles.secondaryButtonText}>MAIN MENU</Text>
        </TouchableOpacity>
      </View>

      {!targetKilled && failCount < MAX_FAILURES && (
        <View style={styles.failWarning}>
          <MaterialCommunityIcons name="alert-outline" size={14} color={GameColors.heatMid} />
          <Text style={styles.failWarningText}>
            {MAX_FAILURES - failCount} failure{MAX_FAILURES - failCount !== 1 ? 's' : ''} remaining
          </Text>
        </View>
      )}
    </View>
  );
}

function StatRow({
  icon,
  label,
  value,
  valueColor,
}: {
  icon: string;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.statRow}>
      <View style={styles.statLeft}>
        <Ionicons name={icon as any} size={16} color={GameColors.textMuted} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={[styles.statValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  topSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 3,
  },
  outcomeIcon: {
    marginBottom: 8,
  },
  outcomeText: {
    fontSize: 24,
    fontWeight: '800' as const,
    letterSpacing: 2,
  },
  ratingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingLabel: {
    color: GameColors.textMuted,
    fontSize: 10,
    fontWeight: '600' as const,
    letterSpacing: 2,
    marginBottom: 8,
  },
  ratingBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 6,
  },
  ratingText: {
    fontSize: 36,
    fontWeight: '900' as const,
  },
  ratingDesc: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 2,
  },
  statsCard: {
    width: Math.min(SCREEN_W - 48, 340),
    backgroundColor: GameColors.uiPanelBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: GameColors.uiPanelBorder,
    overflow: 'hidden',
    marginBottom: 28,
  },
  statsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: GameColors.uiPanelBorder,
  },
  statsHeaderText: {
    color: GameColors.textMuted,
    fontSize: 10,
    fontWeight: '700' as const,
    letterSpacing: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51, 51, 85, 0.5)',
  },
  statLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statLabel: {
    color: GameColors.textSecondary,
    fontSize: 13,
    fontWeight: '500' as const,
  },
  statValue: {
    color: GameColors.textPrimary,
    fontSize: 15,
    fontWeight: '700' as const,
    fontVariant: ['tabular-nums' as const],
  },
  scoreDivider: {
    height: 1,
    backgroundColor: GameColors.uiPanelBorder,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  scoreLabel: {
    color: GameColors.accentGold,
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  scoreValue: {
    color: GameColors.cashGreen,
    fontSize: 20,
    fontWeight: '800' as const,
  },
  buttonContainer: {
    width: Math.min(SCREEN_W - 48, 340),
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: GameColors.cashGreen,
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: GameColors.background,
    fontSize: 15,
    fontWeight: '800' as const,
    letterSpacing: 1,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
  },
  secondaryButtonText: {
    color: GameColors.textSecondary,
    fontSize: 13,
    fontWeight: '600' as const,
    letterSpacing: 1,
  },
  failWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  failWarningText: {
    color: GameColors.heatMid,
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
