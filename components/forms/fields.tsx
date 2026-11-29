import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'lucide-react-native';
import { Chip, Input } from '@/components/ui';
import { useTheme } from '@/lib/theme';
import {
  addDays,
  isSameDay,
  parseDateInput,
  toDateInput,
} from '@/lib/format';
import type { Customer } from '@/lib/types';

export function DateField({
  value,
  onChange,
  label,
  error,
}: {
  value: Date;
  onChange: (date: Date) => void;
  label: string;
  error?: string | null;
}) {
  const { colors } = useTheme();
  const [text, setText] = useState(toDateInput(value));

  useEffect(() => {
    setText(toDateInput(value));
  }, [value]);

  const today = new Date();
  const yesterday = addDays(today, -1);

  return (
    <View>
      <Input
        label={label}
        value={text}
        onChangeText={(next) => {
          setText(next);
          const parsed = parseDateInput(next);
          if (parsed) onChange(parsed);
        }}
        placeholder="YYYY-MM-DD"
        leftIcon={<Calendar size={16} color={colors.muted} />}
        error={error}
        containerStyle={{ marginBottom: 8 }}
      />
      <View style={styles.quickRow}>
        <Chip
          label="Today"
          small
          selected={isSameDay(value, today)}
          onPress={() => onChange(new Date())}
        />
        <Chip
          label="Yesterday"
          small
          selected={isSameDay(value, yesterday)}
          onPress={() => onChange(yesterday)}
        />
      </View>
    </View>
  );
}

export function CustomerChips({
  customers,
  selectedId,
  onSelect,
  includeWalkIn = true,
  walkInLabel = 'Walk-in',
}: {
  customers: Customer[];
  selectedId: string;
  onSelect: (id: string) => void;
  includeWalkIn?: boolean;
  walkInLabel?: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
    >
      {includeWalkIn ? (
        <Chip
          label={walkInLabel}
          small
          selected={!selectedId}
          onPress={() => onSelect('')}
        />
      ) : null}
      {customers.map((customer) => (
        <Chip
          key={customer.id}
          label={customer.name}
          small
          selected={selectedId === customer.id}
          onPress={() => onSelect(customer.id)}
        />
      ))}
    </ScrollView>
  );
}

export function FormSection({
  title,
  children,
  hint,
}: {
  title: string;
  children: React.ReactNode;
  hint?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        {title}
      </Text>
      {children}
      {hint ? (
        <Text style={[styles.hint, { color: colors.muted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 14,
  },
  chipRow: {
    gap: 7,
    paddingRight: 8,
    paddingVertical: 2,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    marginBottom: 9,
    letterSpacing: 0.1,
  },
  hint: {
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },
});
