import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, Search, X } from 'lucide-react-native';
import { useTheme } from '@/lib/theme';
import type { ThemeColors } from '@/lib/theme';

export const MAX_WIDTH = 1120;

export function Container({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.container, style]}>{children}</View>;
}

export function Screen({
  children,
  scroll = true,
  contentStyle,
  background,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  background?: string;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const body = (
    <Container style={contentStyle}>
      {children}
    </Container>
  );
  return (
    <View style={[styles.screen, { backgroundColor: background ?? colors.background }]}>
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: insets.top + 14,
            paddingBottom: 128,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, paddingTop: insets.top + 14 }}>{body}</View>
      )}
    </View>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.pageHeader}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <View style={{ marginBottom: 6 }}>{eyebrow}</View> : null}
        <Text style={[styles.pageTitle, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.pageSubtitle, { color: colors.muted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {action ? <View>{action}</View> : null}
    </View>
  );
}

export function Card({
  children,
  style,
  padded = true,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padded?: boolean;
  onPress?: () => void;
}) {
  const { colors, shadowSoft } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    padding: padded ? 16 : 0,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [base, shadowSoft, style, pressed && { opacity: 0.9 }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, shadowSoft, style]}>{children}</View>;
}

type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'soft';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  fullWidth,
  small,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  small?: boolean;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const palette: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, fg: '#FFFFFF', border: colors.primary },
    secondary: { bg: colors.surface, fg: colors.text, border: colors.borderStrong },
    success: { bg: colors.green, fg: '#FFFFFF', border: colors.green },
    danger: { bg: colors.red, fg: '#FFFFFF', border: colors.red },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    soft: { bg: colors.primarySoft, fg: colors.primary, border: 'transparent' },
  };
  const tone = palette[variant];
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        fullWidth && { width: '100%' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tone.fg} size="small" />
      ) : icon ? (
        icon
      ) : null}
      <Text
        style={[
          styles.buttonLabel,
          small && { fontSize: 13 },
          { color: tone.fg },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  size = 42,
  tone = 'surface',
  accessibilityLabel,
}: {
  icon: React.ReactNode;
  onPress?: () => void;
  size?: number;
  tone?: 'surface' | 'soft' | 'primary' | 'danger';
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const bg =
    tone === 'primary'
      ? colors.primary
      : tone === 'danger'
        ? colors.redSoft
        : tone === 'soft'
          ? colors.surfaceAlt
          : colors.surface;
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2.6,
          backgroundColor: bg,
          borderColor: tone === 'primary' ? colors.primary : colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {icon}
    </Pressable>
  );
}

export function Input({
  label,
  error,
  leftIcon,
  rightElement,
  style,
  containerStyle,
  hint,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string | null;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
  hint?: string;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ marginBottom: 14 }, containerStyle]}>
      {label ? (
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.inputBg,
            borderColor: error
              ? colors.red
              : focused
                ? colors.primary
                : colors.border,
          },
          focused && { borderWidth: 1.6 },
        ]}
      >
        {leftIcon ? <View style={{ marginRight: 8 }}>{leftIcon}</View> : null}
        <TextInput
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            { color: colors.text },
            props.multiline && { minHeight: 74, textAlignVertical: 'top' },
            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
            style,
          ]}
        />
        {rightElement}
      </View>
      {error ? (
        <Text style={[styles.inputHint, { color: colors.red }]}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.inputHint, { color: colors.muted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.searchWrap,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Search size={17} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={[
          styles.searchInput,
          { color: colors.text },
          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
        ]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <X size={16} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  compact,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.segmented,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
      ]}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              compact && { paddingVertical: 7, paddingHorizontal: 12 },
              active && {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.shadow,
                shadowOpacity: 0.08,
                shadowRadius: 4,
                shadowOffset: { width: 0, height: 2 },
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                compact && { fontSize: 12 },
                { color: active ? colors.primary : colors.muted },
                active && { fontWeight: '800' },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  tone = 'primary',
  icon,
  small,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'primary' | 'green' | 'neutral';
  icon?: React.ReactNode;
  small?: boolean;
}) {
  const { colors } = useTheme();
  const accent =
    tone === 'green' ? colors.green : tone === 'neutral' ? colors.textSecondary : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        small && { paddingVertical: 6, paddingHorizontal: 11 },
        {
          backgroundColor: selected ? accent : colors.surface,
          borderColor: selected ? accent : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.chipText,
          small && { fontSize: 11.5 },
          { color: selected ? '#FFFFFF' : colors.textSecondary },
          selected && { fontWeight: '700' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Badge({
  label,
  tone = 'primary',
  icon,
}: {
  label: string;
  tone?: 'primary' | 'green' | 'red' | 'amber' | 'neutral' | 'purple';
  icon?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const map = {
    primary: { bg: colors.primarySoft, fg: colors.primary },
    green: { bg: colors.greenSoft, fg: colors.greenDark },
    red: { bg: colors.redSoft, fg: colors.red },
    amber: { bg: colors.amberSoft, fg: colors.amber },
    purple: { bg: colors.purpleSoft, fg: colors.purple },
    neutral: { bg: colors.surfaceAlt, fg: colors.textSecondary },
  } as const;
  const palette = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {icon}
      <Text style={[styles.badgeText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function Avatar({
  name,
  size = 42,
  tone = 'primary',
}: {
  name: string;
  size?: number;
  tone?: 'primary' | 'green' | 'purple' | 'amber';
}) {
  const { colors } = useTheme();
  const map = {
    primary: { bg: colors.primarySoft, fg: colors.primary },
    green: { bg: colors.greenSoft, fg: colors.greenDark },
    purple: { bg: colors.purpleSoft, fg: colors.purple },
    amber: { bg: colors.amberSoft, fg: colors.amber },
  } as const;
  const palette = map[tone];
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2.8,
        backgroundColor: palette.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          color: palette.fg,
          fontSize: size * 0.36,
          fontWeight: '800',
          letterSpacing: 0.3,
        }}
      >
        {letters || '?'}
      </Text>
    </View>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = 'primary',
  sub,
  onPress,
  compact,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: 'primary' | 'green' | 'amber' | 'red' | 'purple';
  sub?: React.ReactNode;
  onPress?: () => void;
  compact?: boolean;
}) {
  const { colors, shadowSoft } = useTheme();
  const map = {
    primary: { bg: colors.primarySoft, fg: colors.primary },
    green: { bg: colors.greenSoft, fg: colors.greenDark },
    amber: { bg: colors.amberSoft, fg: colors.amber },
    red: { bg: colors.redSoft, fg: colors.red },
    purple: { bg: colors.purpleSoft, fg: colors.purple },
  } as const;
  const palette = map[tone];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.statCard,
        compact && { padding: 13, borderRadius: 18, minWidth: 0 },
        shadowSoft,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed && onPress ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.statIcon,
          compact && { width: 34, height: 34, borderRadius: 11, marginBottom: 9 },
          { backgroundColor: palette.bg },
        ]}
      >
        {icon}
      </View>
      <Text
        style={[
          styles.statValue,
          compact && { fontSize: 18 },
          { color: colors.text },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text
        style={[
          styles.statLabel,
          compact && { fontSize: 11 },
          { color: colors.muted },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {sub ? <View style={{ marginTop: 6 }}>{sub}</View> : null}
    </Pressable>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  icon,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
        {icon}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [
            styles.sectionAction,
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Text style={[styles.sectionActionText, { color: colors.primary }]}>
            {actionLabel}
          </Text>
          <ChevronRight size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
        {icon}
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.emptyMessage, { color: colors.muted }]}>{message}</Text>
      ) : null}
      {action ? <View style={{ marginTop: 16 }}>{action}</View> : null}
    </View>
  );
}

export function FadeIn({
  children,
  delay = 0,
  style,
  from = 12,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
  from?: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(from)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        useNativeDriver: true,
        damping: 16,
        stiffness: 130,
        mass: 0.8,
      }),
    ]).start();
  }, [delay, opacity, translateY]);
  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export function Divider({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();
  return <View style={[{ height: 1, backgroundColor: colors.border }, style]} />;
}

export function ProgressBar({
  value,
  tone = 'primary',
  height = 8,
}: {
  value: number;
  tone?: 'primary' | 'green' | 'amber' | 'red' | 'purple';
  height?: number;
}) {
  const { colors } = useTheme();
  const map = {
    primary: colors.primary,
    green: colors.green,
    amber: colors.amber,
    red: colors.red,
    purple: colors.purple,
  };
  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: colors.surfaceAlt,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          height: '100%',
          borderRadius: height / 2,
          backgroundColor: map[tone],
        }}
      />
    </View>
  );
}

export function colorForTone(colors: ThemeColors, tone: string): string {
  switch (tone) {
    case 'green':
      return colors.green;
    case 'amber':
      return colors.amber;
    case 'red':
      return colors.red;
    case 'purple':
      return colors.purple;
    default:
      return colors.primary;
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  pageSubtitle: {
    fontSize: 13.5,
    marginTop: 3,
    lineHeight: 19,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  buttonSmall: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  buttonLabel: {
    fontSize: 14.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 11,
    paddingHorizontal: 0,
  },
  inputHint: {
    fontSize: 11.5,
    marginTop: 5,
    fontWeight: '500',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 10,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    borderRadius: 20,
    borderWidth: 1,
    padding: 15,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 11,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  sectionActionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
    maxWidth: 320,
  },
});
