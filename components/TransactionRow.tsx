import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Receipt,
} from 'lucide-react-native';
import { useTheme } from '@/lib/theme';
import { formatCurrency, formatRelativeDay, formatTime } from '@/lib/format';
import type { TransactionRow as Row } from '@/lib/analytics';

export function TransactionItem({
  row,
  onPress,
  showDivider,
}: {
  row: Row;
  onPress?: () => void;
  showDivider?: boolean;
}) {
  const { colors } = useTheme();

  const meta =
    row.kind === 'sale'
      ? { icon: Banknote, bg: colors.primarySoft, fg: colors.primary, sign: '+' }
      : row.kind === 'expense'
        ? { icon: Receipt, bg: colors.redSoft, fg: colors.red, sign: '−' }
        : row.kind === 'credit'
          ? { icon: ArrowUpRight, bg: colors.amberSoft, fg: colors.amber, sign: '−' }
          : { icon: ArrowDownLeft, bg: colors.greenSoft, fg: colors.greenDark, sign: '+' };

  const Icon = meta.icon;

  return (
    <>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          { opacity: pressed && onPress ? 0.7 : 1 },
        ]}
      >
        <View style={[styles.icon, { backgroundColor: meta.bg }]}>
          <Icon size={17} color={meta.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {row.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]} numberOfLines={1}>
            {row.subtitle} · {formatRelativeDay(row.date)},{' '}
            {formatTime(row.date)}
          </Text>
        </View>
        <Text style={[styles.amount, { color: meta.fg }]}>
          {meta.sign}
          {formatCurrency(row.amount).replace('₹', '₹')}
        </Text>
      </Pressable>
      {showDivider ? (
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 11,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 10.5,
    marginTop: 2,
  },
  amount: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    marginLeft: 49,
  },
});
