import React, {useEffect} from 'react';
import {StatusBar, Platform} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider as PaperProvider} from 'react-native-paper';
import {AuthProvider} from './context/AuthContext';
import AppNavigator from './navigation/AppNavigator';
import {diseaseDetectionService} from './services/diseaseDetectionService';

const App = () => {
  useEffect(() => {
    // Initialize disease detection service when app starts
    diseaseDetectionService.initialize().catch(console.error);
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider>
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

