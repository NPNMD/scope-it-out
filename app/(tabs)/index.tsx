import React from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useInput } from '@/contexts/InputContext';
import { useGameState } from '@/contexts/GameStateContext';
import DossierCard from '@/components/hud/DossierCard';
import TouchControls from '@/components/hud/TouchControls';
import { GameColors } from '@/constants/colors';
import { ScopeState } from '@/engine/scopePhysics';

let SkiaGameScreen: React.ComponentType<any> | null = null;

if (Platform.OS === 'web') {
  try {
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
  } catch (e) {
    console.warn('Failed to initialize SkiaWeb:', e);
  }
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

function GameHUDOverlay() {
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const { scopeState, targetIndex } = useGameState();

  return (
    <View style={[styles.hudOverlay, { pointerEvents: 'box-none' }]}>
      <View style={[styles.topHud, { top: topInset + 12, pointerEvents: 'box-none' }]}>
        <View style={styles.dossierCorner}>
          <DossierCard targetIndex={targetIndex} />
        </View>
        <BreathMeter scopeState={scopeState} />
      </View>
      <TouchControls />
    </View>
  );
}

export default function GameScreen() {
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
    fontSize: 16,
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
  dossierCorner: {
    flexDirection: 'row',
    alignItems: 'center',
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
