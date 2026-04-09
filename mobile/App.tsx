import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { TasksProvider } from './src/context/TasksContext';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/theme/tokens';

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    secondary: colors.info,
    background: colors.bg,
    surface: colors.surface,
    onSurface: colors.text,
    outline: colors.border,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <TasksProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </TasksProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
