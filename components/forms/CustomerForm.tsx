import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Phone, User } from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Input } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import type { Customer } from '@/lib/types';

export function CustomerForm({
  visible,
  onClose,
  initial,
}: {
  visible: boolean;
  onClose: () => void;
  initial?: Customer | null;
}) {
  const { t, addCustomer, updateCustomer } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  useEffect(() => {
    if (!visible) return;
    setName(initial?.name ?? '');
    setPhone(initial?.phone ?? '');
    setErrors({});
  }, [visible, initial]);

  const save = () => {
    const nextErrors: { name?: string; phone?: string } = {};
    if (!name.trim()) nextErrors.name = t('customers.nameRequired');
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && !(digits.length === 10 || (digits.length === 12 && digits.startsWith('91')))) {
      nextErrors.phone = t('customers.phoneInvalid');
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    if (initial) {
      updateCustomer(initial.id, { name: name.trim(), phone: phone.trim() });
      showToast(t('customers.updated'), 'success');
    } else {
      addCustomer({ name: name.trim(), phone: phone.trim() });
      showToast(t('customers.added'), 'success');
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={initial ? t('customers.edit') : t('customers.add')}
      subtitle={t('customers.subtitle')}
      icon={<User size={20} color={colors.primary} />}
      maxWidth={480}
    >
      <Input
        label={t('common.name')}
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        placeholder={t('customers.nameRequired')}
        leftIcon={<User size={16} color={colors.muted} />}
        error={errors.name}
        autoFocus
      />
      <Input
        label={`${t('common.phone')} (${t('common.optional')})`}
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          setErrors((e) => ({ ...e, phone: undefined }));
        }}
        placeholder={t('customers.phonePlaceholder')}
        keyboardType="phone-pad"
        leftIcon={<Phone size={16} color={colors.muted} />}
        error={errors.phone}
        hint={t('customers.phoneOptional')}
      />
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
      <Text style={[styles.tip, { color: colors.muted }]}>
        {t('customers.subtitle')}
      </Text>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  tip: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 14,
  },
});
