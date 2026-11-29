import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useTheme } from '@/lib/theme';

export function ModalSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 560,
  icon,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: number;
  icon?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= 760;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isDesktop ? 'fade' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          <View
            style={[
              styles.sheet,
              isDesktop
                ? {
                    borderRadius: 26,
                    maxWidth,
                    maxHeight: height - 80,
                    marginBottom: 0,
                  }
                : {
                    borderTopLeftRadius: 26,
                    borderTopRightRadius: 26,
                    maxHeight: height * 0.92,
                    paddingBottom: Math.max(insets.bottom, 16),
                  },
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
            </View>
            <View style={styles.header}>
              <View style={{ flex: 1, flexDirection: 'row', gap: 11, alignItems: 'center' }}>
                {icon ? (
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    {icon}
                  </View>
                ) : null}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                  {subtitle ? (
                    <Text style={[styles.subtitle, { color: colors.muted }]}>
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
              </View>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.close,
                  {
                    backgroundColor: colors.surfaceAlt,
                    opacity: pressed ? 0.6 : 1,
                  },
                ]}
              >
                <X size={18} color={colors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    borderWidth: 1,
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 9,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 4,
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    paddingTop: 4,
  },
});
