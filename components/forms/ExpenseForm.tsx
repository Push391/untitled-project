import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Receipt } from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Chip, Input } from '@/components/ui';
import { DateField, FormSection } from './fields';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { EXPENSE_CATEGORIES, expenseCategoryLabel } from '@/lib/i18n';
import type { Expense } from '@/lib/types';

export function ExpenseForm({
  visible,
  onClose,
  initial,
}: {
  visible: boolean;
  onClose: () => void;
  initial?: Expense | null;
}) {
  const { t, language, addExpense, updateExpense } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Misc');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setAmount(initial ? String(initial.amount) : '');
    setCategory(initial?.category ?? 'Misc');
    setDescription(initial?.description ?? '');
    setDate(initial ? new Date(initial.date) : new Date());
    setError(null);
  }, [visible, initial]);

  const save = () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      setError(t('expenses.amountRequired'));
      return;
    }
    const chosen = new Date(date);
    if (initial) {
      const original = new Date(initial.date);
      if (original.toDateString() === date.toDateString()) {
        chosen.setHours(original.getHours(), original.getMinutes(), 0, 0);
      } else {
        chosen.setHours(12, 0, 0, 0);
      }
    } else if (date.toDateString() === new Date().toDateString()) {
      chosen.setHours(new Date().getHours(), new Date().getMinutes(), 0, 0);
    } else {
      chosen.setHours(12, 0, 0, 0);
    }
    const payload = {
      amount: value,
      category,
      description: description.trim() || expenseCategoryLabel(language, category),
      date: chosen.toISOString(),
    };
    if (initial) {
      updateExpense(initial.id, payload);
      showToast(t('expenses.updated'), 'success');
    } else {
      addExpense(payload);
      showToast(t('expenses.added'), 'success');
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={initial ? t('expenses.edit') : t('expenses.add')}
      subtitle={t('expenses.subtitle')}
      icon={<Receipt size={20} color={colors.primary} />}
      maxWidth={480}
    >
      <Input
        label={t('common.amount')}
        value={amount}
        onChangeText={(text) => {
          setAmount(text);
          setError(null);
        }}
        keyboardType="numeric"
        placeholder="0"
        error={error}
        autoFocus
      />

      <FormSection title={t('common.category')}>
        <View style={styles.chips}>
          {EXPENSE_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={expenseCategoryLabel(language, cat)}
              small
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </View>
      </FormSection>

      <Input
        label={`${t('expenses.description')} (${t('common.optional')})`}
        value={description}
        onChangeText={setDescription}
        placeholder={t('expenses.descriptionPlaceholder')}
      />

      <DateField value={date} onChange={setDate} label={t('common.date')} />

      <View style={styles.actions}>
        <Button
          label={t('common.cancel')}
          variant="secondary"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label={initial ? t('common.saveChanges') : t('common.save')}
          onPress={save}
          style={{ flex: 1.4 }}
        />
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
