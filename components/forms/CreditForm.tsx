import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Input } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { formatCurrency } from '@/lib/format';
import type { CreditType, Customer } from '@/lib/types';

export function CreditForm({
  visible,
  onClose,
  customer,
  type,
  balance,
}: {
  visible: boolean;
  onClose: () => void;
  customer: Customer | null;
  type: CreditType;
  balance: number;
}) {
  const { t, addCredit } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setAmount('');
    setNote('');
    setError(null);
  }, [visible, type, customer?.id]);

  const save = () => {
    if (!customer) return;
    const value = Number(amount);
    if (!value || value <= 0) {
      setError(t('customers.invalidAmount'));
      return;
    }
    if (type === 'payment' && value > balance) {
      setError(t('customers.paymentTooMuch'));
      return;
    }
    addCredit(
      customer.id,
      type,
      value,
      note.trim() || (type === 'credit' ? 'Udhaar entry' : 'Payment received')
    );
    showToast(
      type === 'credit' ? t('customers.creditAdded') : t('customers.paymentAdded'),
      'success'
    );
    onClose();
  };

  const isCredit = type === 'credit';

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={isCredit ? t('customers.giveCredit') : t('customers.receivePayment')}
      subtitle={customer?.name}
      icon={
        isCredit ? (
          <ArrowUpRight size={20} color={colors.amber} />
        ) : (
          <ArrowDownLeft size={20} color={colors.green} />
        )
      }
      maxWidth={440}
    >
      <View
        style={[
          styles.balanceCard,
          {
            backgroundColor: isCredit ? colors.amberSoft : colors.greenSoft,
            borderColor: (isCredit ? colors.amber : colors.green) + '33',
          },
        ]}
      >
        <Text
          style={[
            styles.balanceLabel,
            { color: isCredit ? colors.amber : colors.greenDark },
          ]}
        >
          {t('customers.pendingBalance')}
        </Text>
        <Text
          style={[
            styles.balanceValue,
            { color: isCredit ? colors.amber : colors.greenDark },
          ]}
        >
          {formatCurrency(balance)}
        </Text>
      </View>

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
        hint={
          !isCredit
            ? `${t('customers.balance')}: ${formatCurrency(balance)}`
            : undefined
        }
      />

      <Input
        label={`${t('common.note')} (${t('common.optional')})`}
        value={note}
        onChangeText={setNote}
        placeholder={
          isCredit
            ? t('customers.giveCredit')
            : t('customers.receivePayment')
        }
      />

      <View style={styles.actions}>
        <Button
          label={t('common.cancel')}
          variant="secondary"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label={t('common.save')}
          variant={isCredit ? 'primary' : 'success'}
          onPress={save}
          style={{ flex: 1.4 }}
        />
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  balanceCard: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  balanceLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
