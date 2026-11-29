import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  Boxes,
  Minus,
  Package,
  PackagePlus,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
  Warehouse,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  FadeIn,
  PageHeader,
  Screen,
  SearchField,
  StatCard,
} from '@/components/ui';
import { ProductForm } from '@/components/forms/ProductForm';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { isLowStock, lowStockProducts } from '@/lib/analytics';
import { formatCurrency, formatNumber } from '@/lib/format';
import { categoryLabel } from '@/lib/i18n';
import type { Product } from '@/lib/types';

export default function InventoryScreen() {
  const { data, t, language, adjustStock, deleteProduct } = useApp();
  const { confirm, showToast } = useFeedback();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [lowOnly, setLowOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const low = useMemo(() => lowStockProducts(data.products), [data.products]);
  const stockValue = useMemo(
    () =>
      data.products.reduce(
        (sum, product) => sum + product.purchasePrice * product.stock,
        0
      ),
    [data.products]
  );
  const totalUnits = useMemo(
    () => data.products.reduce((sum, product) => sum + product.stock, 0),
    [data.products]
  );

  const categories = useMemo(
    () => Array.from(new Set(data.products.map((p) => p.category))),
    [data.products]
  );

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...data.products]
      .filter((product) => {
        if (lowOnly && !isLowStock(product)) return false;
        if (category !== 'all' && product.category !== category) return false;
        if (!needle) return true;
        return (
          product.name.toLowerCase().includes(needle) ||
          product.category.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => {
        const lowA = isLowStock(a) ? 0 : 1;
        const lowB = isLowStock(b) ? 0 : 1;
        if (lowA !== lowB) return lowA - lowB;
        return a.name.localeCompare(b.name);
      });
  }, [data.products, search, category, lowOnly]);

  const remove = async (product: Product) => {
    const ok = await confirm({
      title: t('inventory.deleteConfirm'),
      message: product.name,
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
    });
    if (!ok) return;
    deleteProduct(product.id);
    showToast(t('inventory.productDeleted'), 'success');
  };

  return (
    <Screen>
      <FadeIn>
        <PageHeader
          title={t('inventory.title')}
          subtitle={t('inventory.subtitle')}
          action={
            <Button
              label={t('inventory.addProduct')}
              small
              icon={<Plus size={15} color="#FFFFFF" />}
              onPress={() => {
                setEditing(null);
                setShowForm(true);
              }}
            />
          }
        />
      </FadeIn>

      <FadeIn delay={40}>
        <View style={styles.statsRow}>
          <StatCard
            compact
            label={t('inventory.totalItems')}
            value={formatNumber(data.products.length)}
            icon={<Package size={16} color={colors.primary} />}
            tone="primary"
            sub={
              <Text style={[styles.sub, { color: colors.muted }]}>
                {formatNumber(totalUnits)} {t('inventory.units')}
              </Text>
            }
          />
          <StatCard
            compact
            label={t('inventory.totalValue')}
            value={formatCurrency(stockValue)}
            icon={<Warehouse size={16} color={colors.greenDark} />}
            tone="green"
          />
          <StatCard
            compact
            label={t('inventory.lowCount')}
            value={formatNumber(low.length)}
            icon={<TriangleAlert size={16} color={colors.red} />}
            tone="red"
          />
        </View>
      </FadeIn>

      <FadeIn delay={80}>
        <View style={{ marginTop: 16 }}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder={t('inventory.searchPlaceholder')}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Chip
            label={t('inventory.allCategories')}
            small
            selected={category === 'all'}
            onPress={() => setCategory('all')}
          />
          {categories.map((cat) => (
            <Chip
              key={cat}
              label={categoryLabel(language, cat)}
              small
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
          <Chip
            label={t('inventory.lowStockOnly')}
            small
            tone="green"
            icon={
              lowOnly ? <TriangleAlert size={11} color="#FFFFFF" /> : undefined
            }
            selected={lowOnly}
            onPress={() => setLowOnly((value) => !value)}
          />
        </ScrollView>
      </FadeIn>

      <FadeIn delay={110}>
        {filtered.length ? (
          <View style={{ gap: 9 }}>
            {filtered.map((product) => {
              const lowStock = isLowStock(product);
              const margin = product.sellingPrice - product.purchasePrice;
              return (
                <Card key={product.id} padded style={styles.productCard}>
                  <View style={styles.productTop}>
                    <View
                      style={[
                        styles.productIcon,
                        {
                          backgroundColor: lowStock
                            ? colors.redSoft
                            : colors.primarySoft,
                        },
                      ]}
                    >
                      <Boxes
                        size={19}
                        color={lowStock ? colors.red : colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.productName, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {product.name}
                      </Text>
                      <View style={styles.badges}>
                        <Badge
                          label={categoryLabel(language, product.category)}
                          tone="neutral"
                        />
                        {product.stock === 0 ? (
                          <Badge label={t('inventory.outOfStock')} tone="red" />
                        ) : lowStock ? (
                          <Badge label={t('inventory.lowStock')} tone="amber" />
                        ) : (
                          <Badge label={t('inventory.inStock')} tone="green" />
                        )}
                      </View>
                    </View>
                    <View style={styles.productActions}>
                      <Pressable
                        hitSlop={6}
                        onPress={() => {
                          setEditing(product);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={15} color={colors.muted} />
                      </Pressable>
                      <Pressable hitSlop={6} onPress={() => remove(product)}>
                        <Trash2 size={15} color={colors.red} />
                      </Pressable>
                    </View>
                  </View>

                  <View style={[styles.productBottom, { borderTopColor: colors.border }]}>
                    <View style={styles.stockControl}>
                      <Pressable
                        onPress={() => adjustStock(product.id, -1)}
                        style={({ pressed }) => [
                          styles.stockButton,
                          {
                            backgroundColor: colors.surfaceAlt,
                            opacity: pressed ? 0.6 : 1,
                          },
                        ]}
                      >
                        <Minus size={13} color={colors.textSecondary} />
                      </Pressable>
                      <View style={{ alignItems: 'center', minWidth: 44 }}>
                        <Text
                          style={[
                            styles.stockValue,
                            { color: lowStock ? colors.red : colors.text },
                          ]}
                        >
                          {product.stock}
                        </Text>
                        <Text style={[styles.stockUnit, { color: colors.muted }]}>
                          {t('inventory.units')}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => adjustStock(product.id, 1)}
                        style={({ pressed }) => [
                          styles.stockButton,
                          {
                            backgroundColor: colors.primarySoft,
                            opacity: pressed ? 0.6 : 1,
                          },
                        ]}
                      >
                        <Plus size={13} color={colors.primary} />
                      </Pressable>
                    </View>

                    <View style={styles.priceBlock}>
                      <Text style={[styles.priceLabel, { color: colors.muted }]}>
                        {t('inventory.purchasePrice')}
                      </Text>
                      <Text style={[styles.priceValue, { color: colors.textSecondary }]}>
                        {formatCurrency(product.purchasePrice)}
                      </Text>
                    </View>
                    <View style={styles.priceBlock}>
                      <Text style={[styles.priceLabel, { color: colors.muted }]}>
                        {t('inventory.sellingPrice')}
                      </Text>
                      <Text style={[styles.priceValue, { color: colors.primary }]}>
                        {formatCurrency(product.sellingPrice)}
                      </Text>
                    </View>
                    <View style={styles.priceBlock}>
                      <Text style={[styles.priceLabel, { color: colors.muted }]}>
                        {t('inventory.margin')}
                      </Text>
                      <Text style={[styles.priceValue, { color: colors.greenDark }]}>
                        {formatCurrency(margin)}
                      </Text>
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card>
            <EmptyState
              icon={<Package size={26} color={colors.primary} />}
              title={t('inventory.noProducts')}
              action={
                <Button
                  label={t('inventory.addProduct')}
                  icon={<PackagePlus size={15} color="#FFFFFF" />}
                  onPress={() => setShowForm(true)}
                />
              }
            />
          </Card>
        )}
      </FadeIn>

      <ProductForm
        visible={showForm}
        initial={editing}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  sub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 11,
    paddingRight: 8,
    alignItems: 'center',
  },
  productCard: {
    borderRadius: 17,
  },
  productTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  productIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  badges: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 5,
    flexWrap: 'wrap',
  },
  productActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 3,
  },
  productBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    borderTopWidth: 1,
    paddingTop: 11,
  },
  stockControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  stockButton: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stockValue: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 16,
  },
  stockUnit: {
    fontSize: 7.5,
    fontWeight: '600',
  },
  priceBlock: {
    flex: 1,
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 7.5,
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
});
