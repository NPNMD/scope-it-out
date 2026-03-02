import React from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { GameColors } from '@/constants/colors';

let SkiaGameScreen: React.ComponentType | null = null;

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

export default function GameScreen() {
  if (Platform.OS === 'web' && SkiaGameScreen) {
    return (
      <View style={styles.container}>
        <SkiaGameScreen />
      </View>
    );
  }

  const { GameCanvas } = require('@/components/game/GameCanvas');
  return (
    <View style={styles.container}>
      <GameCanvas />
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
});
