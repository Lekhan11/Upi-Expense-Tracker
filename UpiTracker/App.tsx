import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import PermissionsScreen from './src/screens/PermissionsScreen';
import { permissionsService } from './src/services/permissions';
import { useTransactionStore } from './src/store/useTransactionStore';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

type AppStage = 'checking' | 'permissions' | 'ready';

export default function App() {
  const [stage, setStage] = useState<AppStage>('checking');
  const { loadTransactions } = useTransactionStore();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    // Check if this is the first launch
    const isFirst = await permissionsService.isFirstLaunch();
    const allGranted = await permissionsService.allGranted();

    if (isFirst || !allGranted) {
      // First launch or missing permissions → show permissions screen
      setStage('permissions');
    } else {
      // Permissions already granted → start listeners and go to app
      permissionsService.startListeners();
      await loadTransactions();
      await processPending();
      setStage('ready');
    }
  };

  const processPending = async () => {
    try {
      console.log('App: processPending starting...');
      const count = await permissionsService.processPendingMessages();
      console.log('App: processPending done, count:', count);
      if (count > 0) {
        await loadTransactions();
        console.log('App: loadTransactions reloaded after pending');
      }
    } catch (e) {
      console.error('App: processPending FAILED', e);
    }
  };

  const handlePermissionsComplete = async () => {
    console.log('App: handlePermissionsComplete starting...');
    permissionsService.startListeners();
    await loadTransactions();
    await processPending();
    setStage('ready');
    console.log('App: handlePermissionsComplete done, stage=ready');
  };

  if (stage === 'checking') {
    return (
      <SafeAreaProvider>
        <View style={styles.splashContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (stage === 'permissions') {
    return (
      <SafeAreaProvider>
        <PermissionsScreen onComplete={handlePermissionsComplete} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
});