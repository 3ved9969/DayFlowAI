import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { DayProvider } from './src/state/DayContext';
import HomeScreen from './src/screens/HomeScreen';
import InputScreen from './src/screens/InputScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';

type Screen = 'home' | 'input' | 'overview';

function MainApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {currentScreen === 'home' && (
        <HomeScreen
          onGoToInput={() => setCurrentScreen('input')}
          onGoToOverview={() => setCurrentScreen('overview')}
        />
      )}
      {currentScreen === 'input' && (
        <InputScreen onGoBack={() => setCurrentScreen('home')} />
      )}
      {currentScreen === 'overview' && (
        <ScheduleScreen onGoBack={() => setCurrentScreen('home')} />
      )}
    </View>
  );
}

export default function App() {
  return (
    <DayProvider>
      <MainApp />
    </DayProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
});
