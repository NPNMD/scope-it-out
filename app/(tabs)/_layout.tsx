import { Stack } from 'expo-router';
import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';

export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  console.error('[TabLayout ErrorBoundary] Route error:', error.message, error.stack);
  return (
    <View style={ebStyles.container}>
      <Text style={ebStyles.title}>Something went wrong</Text>
      <Text style={ebStyles.message}>{error.message}</Text>
      <Pressable onPress={retry} style={ebStyles.button}>
        <Text style={ebStyles.buttonText}>Retry</Text>
      </Pressable>
    </View>
  );
}

const ebStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' as const, marginBottom: 12 },
  message: { color: '#ff6b6b', fontSize: 14, textAlign: 'center', marginBottom: 24, maxWidth: 400 },
  button: { backgroundColor: '#333', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' as const },
});

export default function TabLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
