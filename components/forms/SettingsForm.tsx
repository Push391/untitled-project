import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Store, Volume2 } from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Chip, Input, Segmented } from '@/components/ui';
import { FormSection } from './fields';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { SHOP_CATEGORIES } from '@/lib/i18n';
import type { Language, ThemeMode } from '@/lib/types';

export function SettingsForm({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { data, t, updateSettings } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [shopCategory, setShopCategory] = useState('Kirana & General Store');
  const [language, setLanguage] = useState<Language>('hi');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [errors, setErrors] = useState<{ shop?: string; owner?: string }>({});

  useEffect(() => {
    if (!visible) return;
    setShopName(data.settings.shopName);
    setOwnerName(data.settings.ownerName);
    setShopCategory(data.settings.shopCategory);
    setLanguage(data.settings.language);
    setTheme(data.settings.theme);
    setVoiceReplies(data.settings.voiceReplies);
    setErrors({});
  }, [visible, data.settings]);

  const save = () => {
    const next: { shop?: string; owner?: string } = {};
    if (!shopName.trim()) next.shop = t('profile.shopRequired');
    if (!ownerName.trim()) next.owner = t('profile.ownerRequired');
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    updateSettings({
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      shopCategory,
      language,
      theme,
      voiceReplies,
    });
    showToast(t('profile.saved'), 'success');
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={t('profile.editShop')}
      subtitle={t('profile.shopDetails')}
      icon={<Store size={20} color={colors.primary} />}
      maxWidth={500}
    >
      <Input
        label={t('profile.shopName')}
        value={shopName}
        onChangeText={(text) => {
          setShopName(text);
          setErrors((e) => ({ ...e, shop: undefined }));
        }}
        error={errors.shop}
      />
      <Input
        label={t('profile.ownerName')}
        value={ownerName}
        onChangeText={(text) => {
          setOwnerName(text);
          setErrors((e) => ({ ...e, owner: undefined }));
        }}
        error={errors.owner}
      />

      <FormSection title={t('profile.shopCategory')}>
        <View style={styles.chips}>
          {SHOP_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              small
              selected={shopCategory === cat}
              onPress={() => setShopCategory(cat)}
            />
          ))}
        </View>
      </FormSection>

      <FormSection title={t('profile.language')}>
        <Segmented
          options={[
            { label: 'हिंदी', value: 'hi' as Language },
            { label: 'English', value: 'en' as Language },
          ]}
          value={language}
          onChange={setLanguage}
        />
      </FormSection>

      <FormSection title={t('profile.appearance')}>
        <Segmented
          options={[
            { label: t('profile.light'), value: 'light' as ThemeMode },
            { label: t('profile.dark'), value: 'dark' as ThemeMode },
          ]}
          value={theme}
          onChange={setTheme}
        />
      </FormSection>

      <View
        style={[
          styles.switchRow,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={styles.switchIcon}>
          <Volume2 size={17} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.switchLabel, { color: colors.text }]}>
            {t('profile.voiceReplies')}
          </Text>
          <Text style={[styles.switchHint, { color: colors.muted }]}>
            {t('profile.voiceRepliesHint')}
          </Text>
        </View>
        <Switch
          value={voiceReplies}
          onValueChange={setVoiceReplies}
          trackColor={{ false: colors.borderStrong, true: colors.primary }}
          thumbColor="#FFFFFF"
        />
      </View>

      <View style={styles.actions}>
        <Button
          label={t('common.cancel')}
          variant="secondary"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label={t('common.saveChanges')}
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
  },
  switchIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  switchHint: {
    fontSize: 10.5,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
});
