import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Package } from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Chip, Input } from '@/components/ui';
import { FormSection } from './fields';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { PRODUCT_CATEGORIES, categoryLabel } from '@/lib/i18n';
import { formatCurrency } from '@/lib/format';
import type { Product } from '@/lib/types';

export function ProductForm({
  visible,
  onClose,
  initial,
}: {
  visible: boolean;
  onClose: () => void;
  initial?: Product | null;
}) {
  const { t, language, addProduct, updateProduct } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Grocery');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockAt, setLowStockAt] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    if (!visible) return;
    setName(initial?.name ?? '');
    setCategory(initial?.category ?? 'Grocery');
    setPurchasePrice(initial ? String(initial.purchasePrice) : '');
    setSellingPrice(initial ? String(initial.sellingPrice) : '');
    setStock(initial ? String(initial.stock) : '');
    setLowStockAt(initial ? String(initial.lowStockAt) : '5');
    setErrors({});
  }, [visible, initial]);

  const buy = Number(purchasePrice) || 0;
  const sell = Number(sellingPrice) || 0;
  const margin = sell - buy;
  const marginPercent = buy > 0 ? (margin / buy) * 100 : 0;

  const save = () => {
    const next: Record<string, string | undefined> = {};
    if (!name.trim()) next.name = t('inventory.nameRequired');
    if (!buy || buy <= 0) next.purchasePrice = t('inventory.invalidPrice');
    if (!sell || sell <= 0) next.sellingPrice = t('inventory.invalidPrice');
    if (stock.trim() === '' || Number(stock) < 0) next.stock = t('inventory.invalidStock');
    if (lowStockAt.trim() === '' || Number(lowStockAt) < 0)
      next.lowStockAt = t('inventory.invalidStock');
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    const payload = {
      name: name.trim(),
      category,
      purchasePrice: buy,
      sellingPrice: sell,
      stock: Math.max(0, Math.round(Number(stock))),
      lowStockAt: Math.max(0, Math.round(Number(lowStockAt))),
    };
    if (initial) {
      updateProduct(initial.id, payload);
      showToast(t('inventory.productUpdated'), 'success');
    } else {
      addProduct(payload);
      showToast(t('inventory.productAdded'), 'success');
    }
    onClose();
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={initial ? t('inventory.editProduct') : t('inventory.addProduct')}
      subtitle={t('inventory.subtitle')}
      icon={<Package size={20} color={colors.primary} />}
      maxWidth={540}
    >
      <Input
        label={t('sales.productName')}
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        placeholder={language === 'hi' ? 'जैसे: पारले-जी बिस्किट' : 'e.g. Parle-G Biscuit'}
        error={errors.name}
        autoFocus
      />

      <FormSection title={t('common.category')}>
        <View style={styles.chips}>
          {PRODUCT_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={categoryLabel(language, cat)}
              small
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </View>
      </FormSection>

      <View style={styles.twoCol}>
        <Input
          label={t('inventory.purchasePrice')}
          value={purchasePrice}
          onChangeText={(text) => {
            setPurchasePrice(text);
            setErrors((e) => ({ ...e, purchasePrice: undefined }));
          }}
          keyboardType="numeric"
          error={errors.purchasePrice}
          containerStyle={{ flex: 1 }}
        />
        <Input
          label={t('inventory.sellingPrice')}
          value={sellingPrice}
          onChangeText={(text) => {
            setSellingPrice(text);
            setErrors((e) => ({ ...e, sellingPrice: undefined }));
          }}
          keyboardType="numeric"
          error={errors.sellingPrice}
          containerStyle={{ flex: 1 }}
        />
      </View>

      <View style={styles.twoCol}>
        <Input
          label={t('inventory.stock')}
          value={stock}
          onChangeText={(text) => {
            setStock(text);
            setErrors((e) => ({ ...e, stock: undefined }));
          }}
          keyboardType="numeric"
          error={errors.stock}
          containerStyle={{ flex: 1 }}
        />
        <Input
          label={t('inventory.lowThreshold')}
          value={lowStockAt}
          onChangeText={(text) => {
            setLowStockAt(text);
            setErrors((e) => ({ ...e, lowStockAt: undefined }));
          }}
          keyboardType="numeric"
          error={errors.lowStockAt}
          containerStyle={{ flex: 1 }}
        />
      </View>

      <View
        style={[
          styles.marginCard,
          {
            backgroundColor: margin >= 0 ? colors.greenSoft : colors.redSoft,
            borderColor: (margin >= 0 ? colors.green : colors.red) + '33',
          },
        ]}
      >
        <Text
          style={[
            styles.marginLabel,
            { color: margin >= 0 ? colors.greenDark : colors.red },
          ]}
        >
          {t('inventory.margin')} {marginPercent > 0 ? `· ${marginPercent.toFixed(0)}%` : ''}
        </Text>
        <Text
          style={[
            styles.marginValue,
            { color: margin >= 0 ? colors.greenDark : colors.red },
          ]}
        >
          {formatCurrency(margin)}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          label={t('common.cancel')}
          variant="secondary"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label={initial ? t('common.saveChanges') : t('common.add')}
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
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  marginCard: {
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  marginLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  marginValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
});
