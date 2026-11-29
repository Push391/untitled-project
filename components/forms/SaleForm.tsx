import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Banknote,
  CircleCheck,
  HandCoins,
  Plus,
  Smartphone,
  Trash2,
} from 'lucide-react-native';
import { ModalSheet } from '@/components/ModalSheet';
import { Button, Card, Chip, Input } from '@/components/ui';
import { CustomerChips, DateField, FormSection } from './fields';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { formatCurrency, isSameDay } from '@/lib/format';
import type { PaymentMode, Sale } from '@/lib/types';

interface DraftItem {
  key: string;
  productId?: string;
  name: string;
  qty: string;
  price: string;
}

const makeKey = () => `it-${Math.random().toString(36).slice(2, 9)}`;

function emptyItem(): DraftItem {
  return { key: makeKey(), name: '', qty: '1', price: '' };
}

export function SaleForm({
  visible,
  onClose,
  initial,
}: {
  visible: boolean;
  onClose: () => void;
  initial?: Sale | null;
}) {
  const { data, t, addSale, updateSale, language } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();

  const [items, setItems] = useState<DraftItem[]>([emptyItem()]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [customerId, setCustomerId] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [focusedItem, setFocusedItem] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!visible) return;
    setFormError(null);
    setItemErrors({});
    setFocusedItem(null);
    if (initial) {
      setItems(
        initial.items.map((item) => ({
          key: makeKey(),
          productId: item.productId,
          name: item.name,
          qty: String(item.qty),
          price: String(item.price),
        }))
      );
      setPaymentMode(initial.paymentMode);
      setCustomerId(initial.customerId ?? '');
      setNote(initial.note ?? '');
      setDate(new Date(initial.date));
    } else {
      setItems([emptyItem()]);
      setPaymentMode('cash');
      setCustomerId('');
      setNote('');
      setDate(new Date());
    }
  }, [visible, initial]);

  const total = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
        0
      ),
    [items]
  );

  const updateItem = (key: string, patch: Partial<DraftItem>) => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
    setItemErrors((current) => {
      const next = { ...current };
      delete next[`${key}-name`];
      delete next[`${key}-qty`];
      delete next[`${key}-price`];
      return next;
    });
  };

  const addItem = (product?: (typeof data.products)[number]) => {
    if (product) {
      const empty = items.find((item) => !item.name.trim());
      const draft: DraftItem = {
        key: empty?.key ?? makeKey(),
        productId: product.id,
        name: product.name,
        qty: '1',
        price: String(product.sellingPrice),
      };
      if (empty) {
        setItems((current) =>
          current.map((item) => (item.key === empty.key ? draft : item))
        );
      } else {
        setItems((current) => [...current, draft]);
      }
      return;
    }
    setItems((current) => [...current, emptyItem()]);
  };

  const removeItem = (key: string) => {
    setItems((current) =>
      current.length === 1 ? [emptyItem()] : current.filter((item) => item.key !== key)
    );
  };

  const save = () => {
    setFormError(null);
    const errors: Record<string, string> = {};
    const clean = items.filter((item) => item.name.trim().length > 0);

    if (!clean.length) {
      setFormError(t('sales.itemRequired'));
      return;
    }

    clean.forEach((item) => {
      if (!Number(item.qty) || Number(item.qty) < 1) {
        errors[`${item.key}-qty`] = t('sales.qtyInvalid');
      }
      if (!Number(item.price) || Number(item.price) <= 0) {
        errors[`${item.key}-price`] = t('sales.priceInvalid');
      }
    });

    if (Object.keys(errors).length) {
      setItemErrors(errors);
      return;
    }

    if (paymentMode === 'credit' && !customerId) {
      setFormError(t('sales.creditNeedsCustomer'));
      return;
    }

    const chosen = new Date(date);
    if (initial && isSameDay(new Date(initial.date), date)) {
      const original = new Date(initial.date);
      chosen.setHours(original.getHours(), original.getMinutes(), 0, 0);
    } else if (isSameDay(chosen, new Date())) {
      const now = new Date();
      chosen.setHours(now.getHours(), now.getMinutes(), 0, 0);
    } else {
      chosen.setHours(12, 0, 0, 0);
    }

    const payload = {
      items: clean.map((item) => ({
        productId: item.productId,
        name: item.name.trim(),
        qty: Math.max(1, Math.round(Number(item.qty))),
        price: Number(item.price),
      })),
      paymentMode,
      customerId: customerId || undefined,
      note: note.trim() || undefined,
      date: chosen.toISOString(),
    };

    if (initial) {
      updateSale(initial.id, payload);
      showToast(t('sales.saleUpdated'), 'success');
    } else {
      addSale(payload);
      showToast(t('sales.saleSaved'), 'success');
    }
    onClose();
  };

  const filteredFor = (text: string) => {
    const needle = text.trim().toLowerCase();
    if (!needle) return [];
    return data.products
      .filter((p) => p.name.toLowerCase().includes(needle))
      .slice(0, 4);
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={initial ? t('sales.editSale') : t('sales.addSale')}
      subtitle={t('sales.stockNote')}
      icon={<Banknote size={20} color={colors.primary} />}
      maxWidth={620}
    >
      {data.products.length ? (
        <FormSection title={t('sales.inventoryHint')}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickProducts}
          >
            {data.products.slice(0, 10).map((product) => (
              <Pressable
                key={product.id}
                onPress={() => addItem(product)}
                style={({ pressed }) => [
                  styles.quickProduct,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Text
                  style={[styles.quickProductName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {product.name}
                </Text>
                <Text style={[styles.quickProductPrice, { color: colors.primary }]}>
                  {formatCurrency(product.sellingPrice)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </FormSection>
      ) : null}

      <FormSection title={t('sales.items')}>
        {items.map((item, index) => {
          const suggestions = filteredFor(item.name).filter(
            (p) => p.id !== item.productId
          );
          const lineTotal =
            (Number(item.price) || 0) * (Number(item.qty) || 0);
          return (
            <Card
              key={item.key}
              style={styles.itemCard}
              padded
            >
              <View style={styles.itemHeader}>
                <View style={styles.itemIndex}>
                  <Text style={styles.itemIndexText}>{index + 1}</Text>
                </View>
                <Text style={[styles.itemTitle, { color: colors.textSecondary }]}>
                  {t('common.items')}
                </Text>
                <Pressable onPress={() => removeItem(item.key)} hitSlop={8}>
                  <Trash2 size={16} color={colors.muted} />
                </Pressable>
              </View>

              <Input
                placeholder={t('sales.productNamePlaceholder')}
                value={item.name}
                onChangeText={(text) => {
                  const exact = data.products.find(
                    (p) => p.name.toLowerCase() === text.trim().toLowerCase()
                  );
                  updateItem(item.key, {
                    name: text,
                    productId: exact?.id,
                    ...(exact && !item.price ? { price: String(exact.sellingPrice) } : {}),
                  });
                }}
                onFocus={() => setFocusedItem(item.key)}
                onBlur={() =>
                  setTimeout(
                    () =>
                      setFocusedItem((current) =>
                        current === item.key ? null : current
                      ),
                    180
                  )
                }
                error={itemErrors[`${item.key}-name`]}
                containerStyle={{ marginBottom: 8 }}
              />

              {focusedItem === item.key && suggestions.length ? (
                <View
                  style={[
                    styles.suggestions,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {suggestions.map((product) => (
                    <Pressable
                      key={product.id}
                      onPress={() => {
                        updateItem(item.key, {
                          productId: product.id,
                          name: product.name,
                          price: String(product.sellingPrice),
                        });
                        setFocusedItem(null);
                      }}
                      style={({ pressed }) => [
                        styles.suggestionRow,
                        { opacity: pressed ? 0.6 : 1 },
                      ]}
                    >
                      <Text
                        style={[styles.suggestionName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {product.name}
                      </Text>
                      <Text style={[styles.suggestionPrice, { color: colors.primary }]}>
                        {formatCurrency(product.sellingPrice)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <View style={styles.twoCol}>
                <Input
                  label={t('common.qty')}
                  value={item.qty}
                  onChangeText={(text) => updateItem(item.key, { qty: text })}
                  keyboardType="numeric"
                  error={itemErrors[`${item.key}-qty`]}
                  containerStyle={{ flex: 1, marginBottom: 0 }}
                />
                <Input
                  label={t('common.price')}
                  value={item.price}
                  onChangeText={(text) => updateItem(item.key, { price: text })}
                  keyboardType="numeric"
                  error={itemErrors[`${item.key}-price`]}
                  containerStyle={{ flex: 1.4, marginBottom: 0 }}
                />
              </View>

              <View style={styles.lineTotalRow}>
                <Text style={[styles.lineTotalLabel, { color: colors.muted }]}>
                  {t('common.total')}
                </Text>
                <Text style={[styles.lineTotalValue, { color: colors.text }]}>
                  {formatCurrency(lineTotal)}
                </Text>
              </View>
            </Card>
          );
        })}

        <Pressable
          onPress={() => addItem()}
          style={({ pressed }) => [
            styles.addItem,
            {
              borderColor: colors.primary + '55',
              backgroundColor: colors.primarySoft,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Plus size={15} color={colors.primary} />
          <Text style={[styles.addItemText, { color: colors.primary }]}>
            {t('sales.addItem')}
          </Text>
        </Pressable>
      </FormSection>

      <FormSection title={t('sales.paymentMode')}>
        <View style={styles.modeRow}>
          {(
            [
              { mode: 'cash' as PaymentMode, label: t('sales.cash'), icon: Banknote },
              { mode: 'upi' as PaymentMode, label: t('sales.upi'), icon: Smartphone },
              { mode: 'credit' as PaymentMode, label: t('sales.credit'), icon: HandCoins },
            ] as const
          ).map(({ mode, label, icon: Icon }) => {
            const active = paymentMode === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => setPaymentMode(mode)}
                style={[
                  styles.mode,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Icon
                  size={17}
                  color={active ? colors.primary : colors.muted}
                />
                <Text
                  style={[
                    styles.modeText,
                    {
                      color: active ? colors.primary : colors.textSecondary,
                      fontWeight: active ? '800' : '600',
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </FormSection>

      <FormSection
        title={`${t('common.name')} ${paymentMode === 'credit' ? '' : `(${t('common.optional')})`}`}
      >
        <CustomerChips
          customers={data.customers}
          selectedId={customerId}
          onSelect={setCustomerId}
          walkInLabel={t('sales.walkIn')}
        />
        {paymentMode === 'credit' && !customerId ? (
          <Text style={[styles.inlineError, { color: colors.amber }]}>
            {t('sales.creditNeedsCustomer')}
          </Text>
        ) : null}
      </FormSection>

      <DateField value={date} onChange={setDate} label={t('common.date')} />

      <Input
        label={`${t('common.note')} (${t('common.optional')})`}
        value={note}
        onChangeText={setNote}
        placeholder={language === 'hi' ? 'जैसे: घर का सामान' : 'e.g. Home delivery'}
      />

      <View
        style={[
          styles.totalCard,
          { backgroundColor: colors.greenSoft, borderColor: colors.green + '33' },
        ]}
      >
        <View>
          <Text style={[styles.totalLabel, { color: colors.greenDark }]}>
            {t('sales.totalAmount')}
          </Text>
          <Text style={[styles.totalValue, { color: colors.greenDark }]}>
            {formatCurrency(total)}
          </Text>
        </View>
        <CircleCheck size={28} color={colors.green} />
      </View>

      {formError ? (
        <Text style={[styles.inlineError, { color: colors.red }]}>{formError}</Text>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={t('common.cancel')}
          variant="secondary"
          onPress={onClose}
          style={{ flex: 1 }}
        />
        <Button
          label={initial ? t('common.saveChanges') : t('sales.addSale')}
          onPress={save}
          style={{ flex: 1.6 }}
        />
      </View>
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  quickProducts: {
    gap: 8,
    paddingRight: 8,
    paddingVertical: 2,
  },
  quickProduct: {
    width: 128,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  quickProductName: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  quickProductPrice: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  itemCard: {
    marginBottom: 10,
    borderRadius: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 9,
  },
  itemIndex: {
    width: 20,
    height: 20,
    borderRadius: 7,
    backgroundColor: '#1D6FF2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemIndexText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  itemTitle: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
  },
  suggestions: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  suggestionName: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
  },
  suggestionPrice: {
    fontSize: 12,
    fontWeight: '800',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  lineTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  lineTotalLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  lineTotalValue: {
    fontSize: 14,
    fontWeight: '800',
  },
  addItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: 12,
  },
  addItemText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mode: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  modeText: {
    fontSize: 12.5,
  },
  inlineError: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 8,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
