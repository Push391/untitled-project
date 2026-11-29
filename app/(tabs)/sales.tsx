import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  Banknote,
  ChevronRight,
  Pencil,
  Plus,
  Receipt,
  ShoppingCart,
  Trash2,
} from 'lucide-react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeIn,
  PageHeader,
  Screen,
  SearchField,
  StatCard,
  Chip,
} from '@/components/ui';
import { ModalSheet } from '@/components/ModalSheet';
import { SaleForm } from '@/components/forms/SaleForm';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import {
  addDays,
  formatCurrency,
  formatDateTime,
  isToday,
  startOfDay,
} from '@/lib/format';
import { monthSales, sumSales, todaySales } from '@/lib/analytics';
import type { PaymentMode, Sale } from '@/lib/types';

type DateFilter = 'all' | 'today' | 'week' | 'month';

export default function SalesScreen() {
  const { data, t, deleteSale } = useApp();
  const { confirm, showToast } = useFeedback();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<PaymentMode | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Sale | null>(null);
  const [detail, setDetail] = useState<Sale | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);

  const todayTotal = useMemo(() => sumSales(todaySales(data.sales)), [data.sales]);
  const monthTotal = useMemo(() => sumSales(monthSales(data.sales)), [data.sales]);
  const allTotal = useMemo(() => sumSales(data.sales), [data.sales]);

  const filtered = useMemo(() => {
    const now = new Date();
    const weekStart = addDays(startOfDay(now), -6);
    const needle = search.trim().toLowerCase();
    return [...data.sales]
      .filter((sale) => {
        if (mode !== 'all' && sale.paymentMode !== mode) return false;
        if (dateFilter === 'today' && !isToday(sale.date)) return false;
        if (dateFilter === 'week' && new Date(sale.date) < weekStart) return false;
        if (dateFilter === 'month') {
          const start = new Date(now.getFullYear(), now.getMonth(), 1);
          if (new Date(sale.date) < start) return false;
        }
        if (!needle) return true;
        return (
          (sale.customerName ?? '').toLowerCase().includes(needle) ||
          sale.items.some((item) => item.name.toLowerCase().includes(needle)) ||
          (sale.note ?? '').toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data.sales, mode, dateFilter, search]);

  const filteredTotal = useMemo(() => sumSales(filtered), [filtered]);
  const shown = filtered.slice(0, visibleCount);

  const modeMeta = (sale: Sale) =>
    sale.paymentMode === 'credit'
      ? { label: t('sales.credit'), tone: 'amber' as const }
      : sale.paymentMode === 'upi'
        ? { label: t('sales.upi'), tone: 'purple' as const }
        : { label: t('sales.cash'), tone: 'green' as const };

  const remove = async (sale: Sale) => {
    const ok = await confirm({
      title: t('sales.deleteConfirm'),
      message: `${sale.items[0]?.name ?? 'Sale'} · ${formatCurrency(sale.total)}`,
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
    });
    if (!ok) return;
    deleteSale(sale.id);
    setDetail(null);
    showToast(t('sales.saleDeleted'), 'success');
  };

  return (
    <Screen>
      <FadeIn>
        <PageHeader
          title={t('sales.title')}
          subtitle={t('sales.subtitle')}
          action={
            <Button
              label={t('sales.addSale')}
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
          {[
            {
              label: t('sales.todayTotal'),
              value: todayTotal,
              tone: 'primary' as const,
              color: colors.primary,
            },
            {
              label: t('sales.monthTotal'),
              value: monthTotal,
              tone: 'green' as const,
              color: colors.greenDark,
            },
            {
              label: t('sales.allTotal'),
              value: allTotal,
              tone: 'purple' as const,
              color: colors.purple,
            },
          ].map((item) => (
            <StatCard
              key={item.label}
              compact
              label={item.label}
              value={formatCurrency(item.value)}
              icon={<Banknote size={16} color={item.color} />}
              tone={item.tone}
            />
          ))}
        </View>
      </FadeIn>

      <FadeIn delay={80}>
        <View style={{ marginTop: 16 }}>
          <SearchField
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              setVisibleCount(12);
            }}
            placeholder={t('sales.searchPlaceholder')}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { value: 'all', label: t('common.all') },
              { value: 'today', label: t('common.today') },
              { value: 'week', label: t('reports.week') },
              { value: 'month', label: t('reports.month') },
            ] as { value: DateFilter; label: string }[]
          ).map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              small
              selected={dateFilter === option.value}
              onPress={() => {
                setDateFilter(option.value);
                setVisibleCount(12);
              }}
            />
          ))}
          <View style={styles.filterGap} />
          {(
            [
              { value: 'all', label: t('sales.allModes') },
              { value: 'cash', label: t('sales.cash') },
              { value: 'upi', label: t('sales.upi') },
              { value: 'credit', label: t('sales.credit') },
            ] as { value: PaymentMode | 'all'; label: string }[]
          ).map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              small
              tone="green"
              selected={mode === option.value}
              onPress={() => {
                setMode(option.value);
                setVisibleCount(12);
              }}
            />
          ))}
        </ScrollView>
      </FadeIn>

      <FadeIn delay={120}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: colors.text }]}>
            {t('sales.history')}
          </Text>
          <Text style={[styles.listTotal, { color: colors.muted }]}>
            {filtered.length} {t('reports.transactions')} ·{' '}
            <Text style={{ color: colors.primary, fontWeight: '800' }}>
              {formatCurrency(filteredTotal)}
            </Text>
          </Text>
        </View>

        {shown.length ? (
          <View style={{ gap: 9 }}>
            {shown.map((sale) => {
              const meta = modeMeta(sale);
              const firstItem = sale.items[0];
              return (
                <Card
                  key={sale.id}
                  padded={false}
                  style={styles.saleRow}
                  onPress={() => setDetail(sale)}
                >
                  <View style={styles.saleInner}>
                    <View
                      style={[
                        styles.saleIcon,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <ShoppingCart size={18} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.saleTitle, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {sale.customerName ??
                          firstItem?.name ??
                          t('txn.sale')}
                      </Text>
                      <Text
                        style={[styles.saleSub, { color: colors.muted }]}
                        numberOfLines={1}
                      >
                        {sale.items.length} {t('common.items')} ·{' '}
                        {formatDateTime(sale.date)}
                      </Text>
                      {sale.items.length > 1 ? (
                        <Text
                          style={[styles.saleItems, { color: colors.muted }]}
                          numberOfLines={1}
                        >
                          {sale.items
                            .slice(1)
                            .map((item) => item.name)
                            .join(', ')}
                        </Text>
                      ) : null}
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 5 }}>
                      <Text style={[styles.saleAmount, { color: colors.text }]}>
                        {formatCurrency(sale.total)}
                      </Text>
                      <Badge label={meta.label} tone={meta.tone} />
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card>
            <EmptyState
              icon={<Receipt size={26} color={colors.primary} />}
              title={t('sales.empty')}
              message={t('sales.stockNote')}
              action={
                <Button
                  label={t('sales.addSale')}
                  icon={<Plus size={15} color="#FFFFFF" />}
                  onPress={() => setShowForm(true)}
                />
              }
            />
          </Card>
        )}

        {filtered.length > shown.length ? (
          <Button
            label={`${t('dashboard.more')} (${filtered.length - shown.length})`}
            variant="secondary"
            onPress={() => setVisibleCount((c) => c + 12)}
            style={{ marginTop: 12 }}
          />
        ) : null}
      </FadeIn>

      <SaleForm
        visible={showForm}
        initial={editing}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
        }}
      />

      <ModalSheet
        visible={!!detail}
        onClose={() => setDetail(null)}
        title={t('sales.editSale')}
        subtitle={detail ? formatDateTime(detail.date) : undefined}
        icon={<Receipt size={20} color={colors.primary} />}
        maxWidth={480}
      >
        {detail ? (
          <View>
            <View
              style={[
                styles.detailTotal,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary + '22' },
              ]}
            >
              <Text style={[styles.detailTotalLabel, { color: colors.primary }]}>
                {t('sales.totalAmount')}
              </Text>
              <Text style={[styles.detailTotalValue, { color: colors.primary }]}>
                {formatCurrency(detail.total)}
              </Text>
            </View>

            {detail.items.map((item, index) => (
              <View
                key={`${item.name}-${index}`}
                style={[styles.detailItem, { borderColor: colors.border }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.detailItemName, { color: colors.text }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.detailItemSub, { color: colors.muted }]}>
                    {item.qty} × {formatCurrency(item.price)}
                  </Text>
                </View>
                <Text style={[styles.detailItemTotal, { color: colors.text }]}>
                  {formatCurrency(item.qty * item.price)}
                </Text>
              </View>
            ))}

            <View style={styles.detailMeta}>
              <Text style={[styles.detailMetaLabel, { color: colors.muted }]}>
                {t('sales.paymentMode')}
              </Text>
              <Badge
                label={
                  detail.paymentMode === 'credit'
                    ? t('sales.credit')
                    : detail.paymentMode === 'upi'
                      ? t('sales.upi')
                      : t('sales.cash')
                }
                tone={
                  detail.paymentMode === 'credit'
                    ? 'amber'
                    : detail.paymentMode === 'upi'
                      ? 'purple'
                      : 'green'
                }
              />
            </View>
            <View style={styles.detailMeta}>
              <Text style={[styles.detailMetaLabel, { color: colors.muted }]}>
                {t('voice.customer')}
              </Text>
              <Text style={[styles.detailMetaValue, { color: colors.text }]}>
                {detail.customerName ?? t('sales.walkIn')}
              </Text>
            </View>
            {detail.note ? (
              <View style={styles.detailMeta}>
                <Text style={[styles.detailMetaLabel, { color: colors.muted }]}>
                  {t('common.note')}
                </Text>
                <Text style={[styles.detailMetaValue, { color: colors.text }]}>
                  {detail.note}
                </Text>
              </View>
            ) : null}

            <View style={styles.detailActions}>
              <Button
                label={t('common.delete')}
                variant="danger"
                icon={<Trash2 size={15} color="#FFFFFF" />}
                onPress={() => remove(detail)}
                style={{ flex: 1 }}
              />
              <Button
                label={t('common.edit')}
                icon={<Pencil size={15} color="#FFFFFF" />}
                onPress={() => {
                  setEditing(detail);
                  setDetail(null);
                  setShowForm(true);
                }}
                style={{ flex: 1.4 }}
              />
            </View>
            <Pressable
              onPress={() => {
                setDetail(null);
                router.push('/customers' as never);
              }}
              style={styles.detailLink}
            >
              <Text style={[styles.detailLinkText, { color: colors.primary }]}>
                {t('customers.title')}
              </Text>
              <ChevronRight size={14} color={colors.primary} />
            </Pressable>
          </View>
        ) : null}
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 11,
    paddingRight: 8,
    alignItems: 'center',
  },
  filterGap: {
    width: 4,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  listTotal: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  saleRow: {
    borderRadius: 16,
  },
  saleInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
  },
  saleIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saleTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  saleSub: {
    fontSize: 10,
    marginTop: 2,
  },
  saleItems: {
    fontSize: 9.5,
    marginTop: 1,
  },
  saleAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  detailTotal: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  detailTotalLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  detailTotalValue: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 2,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingVertical: 10,
    gap: 10,
  },
  detailItemName: {
    fontSize: 13,
    fontWeight: '700',
  },
  detailItemSub: {
    fontSize: 10.5,
    marginTop: 2,
  },
  detailItemTotal: {
    fontSize: 13,
    fontWeight: '800',
  },
  detailMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 10,
  },
  detailMetaLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  detailMetaValue: {
    fontSize: 12.5,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  detailActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 14,
  },
  detailLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
