import React, { useEffect } from 'react';
import { StatusBar, Platform, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { AuthProvider } from './context/AuthContext';
import AppNavigator from './navigation/AppNavigator';
import { diseaseDetectionService } from './services/diseaseDetectionService';
import { initializeNotifications } from './services/notificationService';
import { offlineSyncService } from './services/offlineSyncService';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'VirtualizedLists should never be nested',
  'Require cycle:',
]);

const appTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#708090',
    secondary: '#708090',
    tertiary: '#708090',
    outline: '#708090',
    onSurfaceVariant: '#708090',
  },
};

const App = () => {
  useEffect(() => {
    // Initialize disease detection service when app starts
    diseaseDetectionService.initialize().catch(console.error);

    // Initialize notifications
    initializeNotifications().catch(console.error);

    // Initialize offline sync
    offlineSyncService.initialize().catch(console.error);

    return () => {
      offlineSyncService.cleanup();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={appTheme}>
        <AuthProvider>
          <StatusBar
            barStyle={Platform.OS === 'ios' ? 'dark-content' : 'light-content'}
            backgroundColor="#4CAF50"
          />
          <AppNavigator />
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default App;

