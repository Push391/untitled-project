import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Banknote,
  HandCoins,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Card,
  FadeIn,
  PageHeader,
  ProgressBar,
  Screen,
  Segmented,
  SectionHeader,
  StatCard,
} from '@/components/ui';
import { BarChart, DonutChart, donutColor } from '@/components/Charts';
import { FloatingMic } from '@/components/FloatingMic';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import {
  expenseBreakdown,
  expensesInRange,
  monthlySeries,
  salesInRange,
  salesSeries,
  sumExpenses,
  sumSales,
  todaySales,
  topProducts,
  totalCogs,
  totalPending,
} from '@/lib/analytics';
import {
  addDays,
  formatCompact,
  formatCurrency,
  formatShortWeekday,
  formatMonthLabel,
  startOfDay,
} from '@/lib/format';
import { expenseCategoryLabel } from '@/lib/i18n';

type Period = 'day' | 'week' | 'month';

export default function ReportsScreen() {
  const { data, t, language } = useApp();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [period, setPeriod] = useState<Period>('week');
  const wide = width >= 820;

  const range = useMemo(() => {
    const now = new Date();
    if (period === 'day') {
      return { start: startOfDay(now), end: now };
    }
    if (period === 'week') {
      return { start: addDays(startOfDay(now), -6), end: now };
    }
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now };
  }, [period]);

  const sales = useMemo(
    () => salesInRange(data.sales, range.start, range.end),
    [data.sales, range]
  );
  const expenses = useMemo(
    () => expensesInRange(data.expenses, range.start, range.end),
    [data.expenses, range]
  );

  const revenue = sumSales(sales);
  const expenseTotal = sumExpenses(expenses);
  const cogs = totalCogs(sales, data.products);
  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - expenseTotal;
  const pending = totalPending(data.customers, data.credits);

  const chartData = useMemo(() => {
    if (period === 'month') return monthlySeries(data.sales, 6);
    return salesSeries(data.sales, 7, formatShortWeekday);
  }, [data.sales, period]);

  const breakdown = useMemo(() => expenseBreakdown(expenses), [expenses]);
  const bestSellers = useMemo(() => topProducts(sales, 5), [sales]);
  const bestRevenue = bestSellers[0]?.revenue ?? 1;

  const topCustomers = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; count: number }>();
    for (const sale of sales) {
      if (!sale.customerId) continue;
      const key = sale.customerId;
      const current =
        map.get(key) ??
        { name: sale.customerName ?? 'Customer', revenue: 0, count: 0 };
      current.revenue += sale.total;
      current.count += 1;
      map.set(key, current);
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [sales]);

  const periodLabel =
    period === 'day'
      ? t('reports.dailyReport')
      : period === 'week'
        ? t('reports.weeklyReport')
        : t('reports.monthlyReport');

  const todayRevenue = sumSales(todaySales(data.sales));

  return (
    <>
    <Screen>
      <FadeIn>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backRow, { opacity: pressed ? 0.6 : 1 }]}
        >
          <ArrowLeft size={16} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>
            {t('nav.home')}
          </Text>
        </Pressable>
        <PageHeader
          title={t('reports.title')}
          subtitle={periodLabel}
          eyebrow={
            <Badge
              label={`${t('common.today')}: ${formatCurrency(todayRevenue)}`}
              tone="green"
            />
          }
        />
      </FadeIn>

      <FadeIn delay={40}>
        <Segmented
          options={[
            { label: t('reports.day'), value: 'day' as Period },
            { label: t('reports.week'), value: 'week' as Period },
            { label: t('reports.month'), value: 'month' as Period },
          ]}
          value={period}
          onChange={setPeriod}
        />
      </FadeIn>

      <FadeIn delay={70}>
        <View style={styles.statsGrid}>
          <View style={styles.statCell}>
            <StatCard
              compact
              label={t('reports.sales')}
              value={formatCurrency(revenue)}
              icon={<Banknote size={16} color={colors.primary} />}
              tone="primary"
              sub={
                <Text style={[styles.sub, { color: colors.muted }]}>
                  {sales.length} {t('reports.transactions')}
                </Text>
              }
            />
          </View>
          <View style={styles.statCell}>
            <StatCard
              compact
              label={t('reports.expenses')}
              value={formatCurrency(expenseTotal)}
              icon={<Receipt size={16} color={colors.red} />}
              tone="red"
            />
          </View>
          <View style={styles.statCell}>
            <StatCard
              compact
              label={t('reports.profit')}
              value={formatCurrency(netProfit)}
              icon={<TrendingUp size={16} color={colors.greenDark} />}
              tone="green"
              sub={
                <Text style={[styles.sub, { color: colors.muted }]}>
                  {t('reports.netProfit')}
                </Text>
              }
            />
          </View>
          <View style={styles.statCell}>
            <StatCard
              compact
              label={t('reports.pending')}
              value={formatCurrency(pending)}
              icon={<HandCoins size={16} color={colors.amber} />}
              tone="amber"
            />
          </View>
        </View>
      </FadeIn>

      <FadeIn delay={100}>
        <Card style={{ marginTop: 14 }}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {t('reports.salesTrend')}
              </Text>
              <Text style={[styles.cardSub, { color: colors.muted }]}>
                {period === 'month' ? t('reports.monthlyReport') : t('dashboard.last7Days')}
              </Text>
            </View>
            <Text style={[styles.chartValue, { color: colors.text }]}>
              {formatCurrency(revenue)}
            </Text>
          </View>
          <View style={{ marginTop: 14 }}>
            <BarChart data={chartData} height={156} showValues={period !== 'month'} />
          </View>
          {period === 'month' ? (
            <Text style={[styles.chartNote, { color: colors.muted }]}>
              {formatMonthLabel(range.start)} — {formatMonthLabel(new Date())}
            </Text>
          ) : null}
        </Card>
      </FadeIn>

      <View style={wide ? styles.columns : undefined}>
        <View style={wide ? { flex: 1 } : undefined}>
          <FadeIn delay={130}>
            <Card style={{ marginTop: 14 }}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {t('reports.expenseBreakdown')}
              </Text>
              {breakdown.length ? (
                <View style={styles.breakdownRow}>
                  <DonutChart
                    data={breakdown}
                    size={120}
                    strokeWidth={15}
                    centerLabel={t('reports.expenses')}
                    centerValue={formatCompact(expenseTotal)}
                  />
                  <View style={{ flex: 1, gap: 7 }}>
                    {breakdown.slice(0, 5).map((item, index) => (
                      <View key={item.label} style={styles.legendRow}>
                        <View
                          style={[
                            styles.legendDot,
                            { backgroundColor: donutColor(index) },
                          ]}
                        />
                        <Text
                          style={[
                            styles.legendLabel,
                            { color: colors.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {expenseCategoryLabel(language, item.label)}
                        </Text>
                        <Text style={[styles.legendValue, { color: colors.text }]}>
                          {formatCompact(item.value)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  {t('reports.noData')}
                </Text>
              )}
              <View
                style={[
                  styles.profitRow,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <View style={styles.profitItem}>
                  <Text style={[styles.profitLabel, { color: colors.muted }]}>
                    {t('reports.grossProfit')}
                  </Text>
                  <Text style={[styles.profitValue, { color: colors.text }]}>
                    {formatCurrency(grossProfit)}
                  </Text>
                </View>
                <View style={[styles.profitDivider, { backgroundColor: colors.border }]} />
                <View style={styles.profitItem}>
                  <Text style={[styles.profitLabel, { color: colors.muted }]}>
                    {t('reports.netProfit')}
                  </Text>
                  <Text
                    style={[
                      styles.profitValue,
                      { color: netProfit >= 0 ? colors.greenDark : colors.red },
                    ]}
                  >
                    {formatCurrency(netProfit)}
                  </Text>
                </View>
              </View>
            </Card>
          </FadeIn>
        </View>

        <View style={wide ? { flex: 1 } : undefined}>
          <FadeIn delay={160}>
            <Card style={{ marginTop: 14 }}>
              <View style={styles.cardHeaderRow}>
                <ShoppingBag size={16} color={colors.primary} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {t('reports.bestSellers')}
                </Text>
              </View>
              {bestSellers.length ? (
                <View style={{ gap: 12, marginTop: 12 }}>
                  {bestSellers.map((item, index) => (
                    <View key={item.name}>
                      <View style={styles.sellerRow}>
                        <Text
                          style={[styles.sellerRank, { color: colors.muted }]}
                        >
                          {index + 1}
                        </Text>
                        <Text
                          style={[styles.sellerName, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>
                        <Text style={[styles.sellerValue, { color: colors.text }]}>
                          {formatCurrency(item.revenue)}
                        </Text>
                      </View>
                      <View style={{ marginTop: 5 }}>
                        <ProgressBar
                          value={(item.revenue / bestRevenue) * 100}
                          tone={index === 0 ? 'green' : 'primary'}
                          height={6}
                        />
                      </View>
                      <Text style={[styles.sellerUnits, { color: colors.muted }]}>
                        {item.qty} {t('reports.unitsSold')}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  {t('reports.noData')}
                </Text>
              )}
            </Card>
          </FadeIn>
        </View>
      </View>

      <FadeIn delay={190}>
        <SectionHeader
          title={t('reports.topCustomers')}
          icon={<Users size={16} color={colors.primary} />}
        />
        <Card padded={false} style={{ paddingHorizontal: 14, paddingVertical: 4 }}>
          {topCustomers.length ? (
            topCustomers.map((customer, index) => (
              <View
                key={customer.name}
                style={[
                  styles.customerRow,
                  index < topCustomers.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Avatar
                  name={customer.name}
                  size={36}
                  tone={index === 0 ? 'amber' : 'primary'}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.customerName, { color: colors.text }]}>
                    {customer.name}
                  </Text>
                  <Text style={[styles.customerSub, { color: colors.muted }]}>
                    {customer.count} {t('reports.transactions')}
                  </Text>
                </View>
                {index === 0 ? (
                  <Trophy size={14} color={colors.amber} />
                ) : null}
                <Text style={[styles.customerValue, { color: colors.text }]}>
                  {formatCurrency(customer.revenue)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              {t('reports.noData')}
            </Text>
          )}
        </Card>
      </FadeIn>
    </Screen>
    <FloatingMic bottom={24} />
    </>
  );
}

const styles = StyleSheet.create({
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },
  backText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 14,
  },
  statCell: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 140,
  },
  sub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  cardSub: {
    fontSize: 10.5,
    marginTop: 2,
  },
  chartValue: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  chartNote: {
    fontSize: 10,
    marginTop: 8,
    textAlign: 'center',
  },
  columns: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'stretch',
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '600',
  },
  legendValue: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  profitRow: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 14,
    alignItems: 'center',
  },
  profitItem: {
    flex: 1,
  },
  profitDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 12,
  },
  profitLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  profitValue: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sellerRank: {
    fontSize: 10,
    fontWeight: '800',
    width: 12,
  },
  sellerName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  sellerValue: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  sellerUnits: {
    fontSize: 9,
    marginTop: 3,
    marginLeft: 20,
  },
  emptyText: {
    fontSize: 11.5,
    textAlign: 'center',
    paddingVertical: 22,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  customerName: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  customerSub: {
    fontSize: 9.5,
    marginTop: 2,
  },
  customerValue: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
