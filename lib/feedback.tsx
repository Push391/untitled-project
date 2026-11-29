import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CircleCheck, CircleAlert, Info, TriangleAlert } from 'lucide-react-native';
import { useTheme } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastKind = 'success' | 'error' | 'info';

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface FeedbackContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; kind: ToastKind } | null>(
    null
  );
  const [confirmState, setConfirmState] = useState<
    (ConfirmOptions & { resolve: (value: boolean) => void }) | null
  >(null);
  const translateY = useRef(new Animated.Value(-120)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, kind: ToastKind = 'success') => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, kind });
      translateY.setValue(-120);
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 18,
        stiffness: 220,
        mass: 0.9,
      }).start();
      timer.current = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: -140,
          duration: 220,
          useNativeDriver: true,
        }).start(() => setToast(null));
      }, 2800);
    },
    [translateY]
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        setConfirmState({ ...options, resolve });
      }),
    []
  );

  const finish = useCallback(
    (value: boolean) => {
      confirmState?.resolve(value);
      setConfirmState(null);
    },
    [confirmState]
  );

  const value = useMemo(() => ({ showToast, confirm }), [showToast, confirm]);

  const toastStyles =
    toast?.kind === 'error'
      ? { bg: colors.redSoft, fg: colors.red, icon: CircleAlert }
      : toast?.kind === 'info'
        ? { bg: colors.primarySoft, fg: colors.primary, icon: Info }
        : { bg: colors.greenSoft, fg: colors.green, icon: CircleCheck };
  const ToastIcon = toastStyles.icon;

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.toastWrap,
            { top: insets.top + 10, transform: [{ translateY }] },
          ]}
        >
          <View
            style={[
              styles.toast,
              { backgroundColor: toastStyles.bg, borderColor: toastStyles.fg + '33' },
            ]}
          >
            <ToastIcon size={18} color={toastStyles.fg} />
            <Text
              style={[styles.toastText, { color: toastStyles.fg }]}
              numberOfLines={3}
            >
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      ) : null}

      <Modal
        visible={!!confirmState}
        transparent
        animationType="fade"
        onRequestClose={() => finish(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.dialog,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.dialogIcon,
                {
                  backgroundColor: confirmState?.destructive
                    ? colors.redSoft
                    : colors.primarySoft,
                },
              ]}
            >
              <TriangleAlert
                size={22}
                color={confirmState?.destructive ? colors.red : colors.primary}
              />
            </View>
            <Text style={[styles.dialogTitle, { color: colors.text }]}>
              {confirmState?.title}
            </Text>
            {confirmState?.message ? (
              <Text style={[styles.dialogMessage, { color: colors.muted }]}>
                {confirmState.message}
              </Text>
            ) : null}
            <View style={styles.dialogActions}>
              <Pressable
                onPress={() => finish(false)}
                style={({ pressed }) => [
                  styles.dialogButton,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.dialogButtonText, { color: colors.textSecondary }]}>
                  {confirmState?.cancelLabel ?? 'Cancel'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => finish(true)}
                style={({ pressed }) => [
                  styles.dialogButton,
                  {
                    backgroundColor: confirmState?.destructive
                      ? colors.red
                      : colors.primary,
                    borderColor: 'transparent',
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.dialogButtonText, { color: '#FFFFFF' }]}>
                  {confirmState?.confirmLabel ?? 'Confirm'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used inside FeedbackProvider');
  return ctx;
}

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 999,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: 460,
    width: '100%',
  },
  toastText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 19,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
  },
  dialogIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  dialogMessage: {
    marginTop: 8,
    fontSize: 13.5,
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  dialogButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
