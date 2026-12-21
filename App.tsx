import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { useCompanionStore } from './src/store/useCompanionStore';
import { Colors } from './src/theme/tokens';

export default function App() {
  const { initialized, settings, initialize } = useCompanionStore();
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!initialized) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={Colors.redPrimary} />
      </View>
    );
  }

  const showWelcome = settings.first_launch_done !== 'true' && !onboardingDone;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {showWelcome ? (
        <WelcomeScreen onComplete={() => setOnboardingDone(true)} />
      ) : (
        <AppNavigator />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
