import React from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';
import DossierCard from '@/components/hud/DossierCard';
import TouchControls from '@/components/hud/TouchControls';
import LevelHud from '@/components/hud/LevelHud';
import TitleScreen from '@/components/screens/TitleScreen';
import BriefingScreen from '@/components/screens/BriefingScreen';
import LevelStartScreen from '@/components/screens/LevelStartScreen';
import BountyResultScreen from '@/components/screens/BountyResultScreen';
import ShopScreen from '@/components/screens/ShopScreen';
import GameOverScreen from '@/components/screens/GameOverScreen';
import SettingsScreen from '@/components/screens/SettingsScreen';
import { GameColors } from '@/constants/colors';
import { PIXEL_FONT } from '@/constants/fonts';
import { ScopeState } from '@/engine/scopePhysics';

let SkiaGameScreen: React.ComponentType<any> | null = null;

if (Platform.OS === 'web') {
  const { WithSkiaWeb } = require('@shopify/react-native-skia/lib/module/web');
  const domain = process.env.EXPO_PUBLIC_DOMAIN || 'localhost:5000';
  const protocol = domain.includes('localhost') ? 'http' : 'https';
  const wasmUrl = `${protocol}://${domain}/canvaskit/canvaskit.wasm`;

  SkiaGameScreen = () => (
    <WithSkiaWeb
      getComponent={() => import('@/components/game/GameCanvas').then(m => ({ default: m.GameCanvas }))}
      fallback={
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Initializing engine...</Text>
        </View>
      }
      opts={{ locateFile: (_file: string) => wasmUrl }}
    />
  );
}

function BreathMeter({ scopeState }: { scopeState: ScopeState }) {
  const ratio = scopeState.breathStamina / scopeState.maxBreathStamina;
  const barColor = scopeState.isHoldingBreath
    ? (ratio > 0.3 ? GameColors.breathFull : GameColors.breathDepleted)
    : GameColors.breathFull;

  return (
    <View style={breathStyles.container}>
      <View style={breathStyles.track}>
        <View style={[breathStyles.fill, { width: `${ratio * 100}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

function TimerDisplay({ timeRemaining }: { timeRemaining: number }) {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const isLow = timeRemaining <= 15;

  return (
    <View style={timerStyles.container}>
      <Text style={[timerStyles.text, isLow && timerStyles.textLow]}>
        {minutes}:{seconds.toString().padStart(2, '0')}
      </Text>
    </View>
  );
}

function GameHUDOverlay() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const { scopeState, targetIndex, timeRemaining } = useGameState();

  return (
    <View style={[styles.hudOverlay, { pointerEvents: 'box-none' }]}>
      <View style={[styles.topHud, { top: topInset + 8, pointerEvents: 'box-none' }]}>
        <View style={styles.dossierCorner}>
          <DossierCard targetIndex={targetIndex} />
        </View>
        <View style={styles.topCenter}>
          <TimerDisplay timeRemaining={timeRemaining} />
        </View>
        <BreathMeter scopeState={scopeState} />
      </View>
      <View style={[styles.levelHudPosition, { top: topInset + 72, pointerEvents: 'box-none' }]}>
        <LevelHud />
      </View>
      <TouchControls />
    </View>
  );
}

function PlayingScreen() {
  const { panResponder } = useInput();

  if (Platform.OS === 'web') {
    if (SkiaGameScreen) {
      return (
        <View style={styles.container}>
          <SkiaGameScreen />
          <GameHUDOverlay />
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Failed to initialize game engine. Please refresh the page.</Text>
        </View>
      </View>
    );
  }

  const { GameCanvas } = require('@/components/game/GameCanvas');
  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <GameCanvas />
      <GameHUDOverlay />
    </View>
  );
}

export default function GameScreen() {
  const { gamePhase } = useGameState();

  switch (gamePhase) {
    case 'menu':
      return <TitleScreen />;
    case 'levelStart':
      return <LevelStartScreen />;
    case 'briefing':
      return <BriefingScreen />;
    case 'playing':
      return <PlayingScreen />;
    case 'bountyResult':
      return <BountyResultScreen />;
    case 'levelComplete':
      return <BountyResultScreen />;
    case 'levelFailed':
      return <BountyResultScreen />;
    case 'shop':
      return <ShopScreen />;
    case 'gameover':
      return <GameOverScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <TitleScreen />;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  loading: {
    flex: 1,
    backgroundColor: GameColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: GameColors.textSecondary,
    fontSize: 10,
    fontFamily: PIXEL_FONT,
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  hudOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  topHud: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  topCenter: {
    alignItems: 'center',
  },
  dossierCorner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelHudPosition: {
    position: 'absolute',
    left: 12,
  },
});

const breathStyles = StyleSheet.create({
  container: {
    width: 100,
    alignItems: 'flex-end',
  },
  track: {
    width: 80,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});

const timerStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: GameColors.hudBorder,
  },
  text: {
    color: GameColors.textPrimary,
    fontSize: 12,
    fontFamily: PIXEL_FONT,
    fontVariant: ['tabular-nums'] as any,
  },
  textLow: {
    color: GameColors.breathDepleted,
  },
});
