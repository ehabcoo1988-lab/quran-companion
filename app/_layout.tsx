import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MiniPlayer } from '../components/MiniPlayer';
import { colors, spacing } from '../theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'AmiriQuran-Regular': require('../assets/fonts/AmiriQuran-Regular.ttf'),
  });
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<Error | null>(null);
  const fontsReady = fontsLoaded || !!fontError;

  useEffect(() => {
    if ((fontsReady && dbReady) || dbError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady, dbReady, dbError]);

  // Keep the native splash screen visible (return null, don't mount anything)
  // until fonts are settled. The SQLiteProvider below renders null internally
  // while it copies/opens the bundled DB, so it's safe to mount immediately.
  if (!fontsReady) {
    return null;
  }

  if (dbError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>
          The Quran text could not be loaded. Try reinstalling the app.
        </Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SQLiteProvider
          databaseName="quran.db"
          assetSource={{ assetId: require('../assets/data/quran.db') }}
          onInit={async () => setDbReady(true)}
          onError={(e) => setDbError(e)}
        >
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />
          </View>
          <MiniPlayer />
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
