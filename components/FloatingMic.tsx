import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mic } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';
import { useVoiceAssistant } from '@/lib/voiceAssistant';
import { useApp } from '@/lib/store';

export function FloatingMic({ bottom }: { bottom?: number }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { openVoice } = useVoiceAssistant();
  const { t } = useApp();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        { bottom: bottom ?? insets.bottom + 92, right: 16 },
      ]}
    >
      <Pressable
        accessibilityLabel={t('voice.tapToSpeak')}
        onPress={() => openVoice()}
        style={({ pressed }) => [
          styles.button,
          {
            opacity: pressed ? 0.88 : 1,
            transform: [{ scale: pressed ? 0.96 : 1 }],
            shadowColor: colors.primary,
          },
        ]}
      >
        <LinearGradient
          colors={['#2C7DF7', '#0EA06A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <Mic size={24} color="#FFFFFF" strokeWidth={2.2} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    zIndex: 40,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 8,
  },
  gradient: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
