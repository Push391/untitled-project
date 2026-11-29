import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AppProvider } from '@/lib/store';
import { FeedbackProvider } from '@/lib/feedback';
import { VoiceAssistantProvider } from '@/lib/voiceAssistant';
import { useTheme } from '@/lib/theme';

function RootNavigator() {
  const { isDark, colors } = useTheme();

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="expenses" options={{ headerShown: false }} />
        <Stack.Screen name="reports" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <SafeAreaProvider>
      <AppProvider>
        <FeedbackProvider>
          <VoiceAssistantProvider>
            <RootNavigator />
          </VoiceAssistantProvider>
        </FeedbackProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
