import './src/styles/global.css';
import React from 'react';
import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import RootNavigator from '@/navigation/RootNavigator';
import { ErrorBoundary, OfflineBanner } from '@/components/ui';

export default function App() {
  return (
    <GestureHandlerRootView style={appStyles.root}>
      <SafeAreaProvider>
        <PaperProvider>
          <ErrorBoundary>
            <OfflineBanner />
            <NavigationContainer>
              <RootNavigator />
              <StatusBar style="auto" />
            </NavigationContainer>
          </ErrorBoundary>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const appStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
