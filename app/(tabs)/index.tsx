import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ArrowRight,
  Banknote,
  ChevronRight,
  Globe,
  HandCoins,
  Moon,
  Package,
  PackagePlus,
  Plus,
  Receipt,
  Sparkles,
  Sun,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Users,
} from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Card,
  FadeIn,
  MAX_WIDTH,
  Screen,
  SectionHeader,
  StatCard,
} from '@/components/ui';
import { BarChart } from '@/components/Charts';
import { MicButton } from '@/components/MicButton';
import { TransactionItem } from '@/components/TransactionRow';
import { SaleForm } from '@/components/forms/SaleForm';
import { ExpenseForm } from '@/components/forms/ExpenseForm';
import { CustomerForm } from '@/components/forms/CustomerForm';
import { ProductForm } from '@/components/forms/ProductForm';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { useVoiceAssistant } from '@/lib/voiceAssistant';
import {
  lowStockProducts,
  recentTransactions,
  salesGrowth,
  salesSeries,
  sumExpenses,
  sumSales,
  todayExpenses,
  todaySales,
  totalCogs,
  totalPending,
} from '@/lib/analytics';
import {
  formatCurrency,
  formatDayLabel,
  formatNumber,
  formatShortWeekday,
} from '@/lib/format';

export default function HomeScreen() {
  const { data, t, language, updateSettings } = useApp();
  const { colors, isDark } = useTheme();
  const { openVoice } = useVoiceAssistant();
  const { width } = useWindowDimensions();
  const [showSale, setShowSale] = useState(false);
  const [showExpense, setShowExpense] = useState(false);
  const [showCustomer, setShowCustomer] = useState(false);
  const [showProduct, setShowProduct] = useState(false);

  const usable = Math.min(width, MAX_WIDTH) - 32;
  const columns = usable >= 720 ? 3 : 2;
  const cardWidth = (usable - (columns - 1) * 10) / columns;

  const stats = useMemo(() => {
    const today = todaySales(data.sales);
    const revenue = sumSales(today);
    const expense = sumExpenses(todayExpenses(data.expenses));
    const profit = revenue - totalCogs(today, data.products) - expense;
    const pending = totalPending(data.customers, data.credits);
    const low = lowStockProducts(data.products);
    return { today, revenue, expense, profit, pending, low };
  }, [data]);

  const series = useMemo(
    () => salesSeries(data.sales, 7, formatShortWeekday),
    [data.sales]
  );
  const weekTotal = series.reduce((sum, point) => sum + point.value, 0);
  const growth = useMemo(() => salesGrowth(data.sales), [data.sales]);
  const recent = useMemo(
    () =>
      recentTransactions(
        data.sales,
        data.expenses,
        data.customers,
        data.credits,
        6
      ),
    [data]
  );

  const go = (path: string) => router.push(path as never);
  const firstName = data.settings.ownerName.split(' ')[0];

  const statItems = [
    {
      key: 'sales',
      label: t('dashboard.todaySales'),
      value: formatCurrency(stats.revenue),
      icon: <Banknote size={18} color={colors.primary} />,
      tone: 'primary' as const,
      onPress: () => go('/sales'),
      sub: (
        <Badge
          label={`${growth >= 0 ? '+' : ''}${growth.toFixed(0)}% ${t('dashboard.vsYesterday')}`}
          tone={growth >= 0 ? 'green' : 'red'}
          icon={
            growth >= 0 ? (
              <TrendingUp size={10} color={colors.greenDark} />
            ) : (
              <TrendingDown size={10} color={colors.red} />
            )
          }
        />
      ),
    },
    {
      key: 'expense',
      label: t('dashboard.todayExpenses'),
      value: formatCurrency(stats.expense),
      icon: <Receipt size={18} color={colors.red} />,
      tone: 'red' as const,
      onPress: () => go('/expenses'),
      sub: (
        <Text style={[styles.statSub, { color: colors.muted }]}>
          {stats.today.length} {t('reports.transactions')}
        </Text>
      ),
    },
    {
      key: 'profit',
      label: t('dashboard.profit'),
      value: formatCurrency(stats.profit),
      icon: <TrendingUp size={18} color={colors.greenDark} />,
      tone: 'green' as const,
      sub: (
        <Text style={[styles.statSub, { color: colors.muted }]}>
          {t('reports.netProfit')}
        </Text>
      ),
    },
    {
      key: 'pending',
      label: t('dashboard.pending'),
      value: formatCurrency(stats.pending),
      icon: <HandCoins size={18} color={colors.amber} />,
      tone: 'amber' as const,
      onPress: () => go('/customers'),
      sub: (
        <Text style={[styles.statSub, { color: colors.muted }]}>
          {data.customers.length} {t('profile.allCustomers')}
        </Text>
      ),
    },
    {
      key: 'products',
      label: t('dashboard.products'),
      value: formatNumber(data.products.length),
      icon: <Package size={18} color={colors.purple} />,
      tone: 'purple' as const,
      onPress: () => go('/inventory'),
      sub: (
        <Text style={[styles.statSub, { color: colors.muted }]}>
          {formatNumber(data.products.reduce((sum, p) => sum + p.stock, 0))}{' '}
          {t('inventory.units')}
        </Text>
      ),
    },
    {
      key: 'low',
      label: t('dashboard.lowStock'),
      value: formatNumber(stats.low.length),
      icon: <TriangleAlert size={18} color={colors.red} />,
      tone: 'red' as const,
      onPress: () => go('/inventory'),
      sub: (
        <Text style={[styles.statSub, { color: colors.muted }]}>
          {stats.low.length ? t('dashboard.viewInventory') : t('inventory.inStock')}
        </Text>
      ),
    },
  ];

  const quickActions = [
    {
      label: t('dashboard.newSale'),
      icon: <Plus size={19} color={colors.primary} />,
      bg: colors.primarySoft,
      onPress: () => setShowSale(true),
    },
    {
      label: t('dashboard.addExpense'),
      icon: <Receipt size={19} color={colors.red} />,
      bg: colors.redSoft,
      onPress: () => setShowExpense(true),
    },
    {
      label: t('dashboard.addCustomer'),
      icon: <Users size={19} color={colors.amber} />,
      bg: colors.amberSoft,
      onPress: () => setShowCustomer(true),
    },
    {
      label: t('dashboard.addProduct'),
      icon: <PackagePlus size={19} color={colors.greenDark} />,
      bg: colors.greenSoft,
      onPress: () => setShowProduct(true),
    },
  ];

  return (
    <Screen>
      <FadeIn>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Avatar name={data.settings.ownerName} size={44} tone="primary" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.greeting, { color: colors.muted }]}>
                {t('dashboard.namaste')}, {firstName}
              </Text>
              <Text
                style={[styles.shopName, { color: colors.text }]}
                numberOfLines={1}
              >
                {data.settings.shopName}
              </Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() =>
                updateSettings({ language: language === 'hi' ? 'en' : 'hi' })
              }
              style={({ pressed }) => [
                styles.langPill,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Globe size={13} color={colors.primary} />
              <Text style={[styles.langText, { color: colors.primary }]}>
                {language === 'hi' ? 'EN' : 'हिं'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                updateSettings({ theme: isDark ? 'light' : 'dark' })
              }
              style={({ pressed }) => [
                styles.themeButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              {isDark ? (
                <Sun size={16} color={colors.amber} />
              ) : (
                <Moon size={16} color={colors.primary} />
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.dateRow}>
          <Text style={[styles.dateText, { color: colors.muted }]}>
            {formatDayLabel(new Date())}
          </Text>
          <View style={styles.liveDot} />
          <Text
            style={[styles.dateText, { color: colors.green, flexShrink: 1 }]}
            numberOfLines={1}
          >
            {t('dashboard.businessAtGlance')}
          </Text>
        </View>
      </FadeIn>

      <FadeIn delay={50}>
        <LinearGradient
          colors={['#1D6FF2', '#1290C9', '#0EA06A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.heroBadge}>
                <Sparkles size={12} color="#FFFFFF" />
                <Text style={styles.heroBadgeText}>{t('voice.title')}</Text>
              </View>
              <Text style={styles.heroTitle}>
                {language === 'hi'
                  ? 'बोलकर अपना बिज़नेस चलाएँ'
                  : 'Run your business with your voice'}
              </Text>
              <Text style={styles.heroSubtitle} numberOfLines={2}>
                {t('app.tagline')}
              </Text>
            </View>
            <View style={styles.heroMic}>
              <MicButton size={62} variant="light" onPress={() => openVoice()} />
            </View>
          </View>
          <View style={styles.heroFooter}>
            <Pressable
              onPress={() => openVoice()}
              style={({ pressed }) => [
                styles.heroCta,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.heroCtaText}>{t('voice.tapToSpeak')}</Text>
              <ArrowRight size={14} color={colors.primaryDark} />
            </Pressable>
            <Text style={styles.heroHint}>
              {language === 'hi' ? 'हिंदी · English' : 'Hindi · English'}
            </Text>
          </View>
        </LinearGradient>
      </FadeIn>

      <FadeIn delay={90}>
        <View style={styles.statsGrid}>
          {statItems.map((item) => (
            <View key={item.key} style={{ width: cardWidth }}>
              <StatCard
                label={item.label}
                value={item.value}
                icon={item.icon}
                tone={item.tone}
                onPress={item.onPress}
                sub={item.sub}
                compact
              />
            </View>
          ))}
        </View>
      </FadeIn>

      {stats.low.length ? (
        <FadeIn delay={130}>
          <Pressable
            onPress={() => go('/inventory')}
            style={({ pressed }) => [
              styles.lowStock,
              {
                backgroundColor: colors.amberSoft,
                borderColor: colors.amber + '33',
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View style={[styles.lowIcon, { backgroundColor: colors.surface }]}>
              <TriangleAlert size={18} color={colors.amber} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.lowTitle, { color: colors.amber }]}>
                {t('dashboard.lowStockTitle')}
              </Text>
              <Text
                style={[styles.lowNames, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {stats.low
                  .slice(0, 3)
                  .map((p) => p.name)
                  .join(', ')}
                {stats.low.length > 3
                  ? ` +${stats.low.length - 3} ${t('dashboard.more')}`
                  : ''}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.amber} />
          </Pressable>
        </FadeIn>
      ) : null}

      <FadeIn delay={160}>
        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: colors.text }]}>
                {t('dashboard.salesPerformance')}
              </Text>
              <Text style={[styles.chartSub, { color: colors.muted }]}>
                {t('dashboard.last7Days')}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.chartTotal, { color: colors.text }]}>
                {formatCurrency(weekTotal)}
              </Text>
              <Badge
                label={`${growth >= 0 ? '+' : ''}${growth.toFixed(0)}%`}
                tone={growth >= 0 ? 'green' : 'red'}
                icon={
                  growth >= 0 ? (
                    <TrendingUp size={10} color={colors.greenDark} />
                  ) : (
                    <TrendingDown size={10} color={colors.red} />
                  )
                }
              />
            </View>
          </View>
          <View style={{ marginTop: 14 }}>
            <BarChart data={series} height={148} />
          </View>
          <View style={styles.chartFooter}>
            <View style={styles.legend}>
              <View style={[styles.legendDot, { backgroundColor: colors.green }]} />
              <Text style={[styles.legendText, { color: colors.muted }]}>
                {t('common.today')}
              </Text>
              <View
                style={[styles.legendDot, { backgroundColor: colors.primary }]}
              />
              <Text style={[styles.legendText, { color: colors.muted }]}>
                {t('dashboard.last7Days')}
              </Text>
            </View>
            <Pressable onPress={() => go('/reports')}>
              <Text style={[styles.reportLink, { color: colors.primary }]}>
                {t('profile.reports')}
              </Text>
            </Pressable>
          </View>
        </Card>
      </FadeIn>

      <FadeIn delay={200}>
        <SectionHeader title={t('dashboard.quickActions')} />
        <View style={styles.quickRow}>
          {quickActions.map((action) => (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              style={({ pressed }) => [
                styles.quickAction,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: action.bg }]}>
                {action.icon}
              </View>
              <Text
                style={[styles.quickLabel, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </FadeIn>

      <FadeIn delay={240}>
        <View style={{ marginTop: 18 }}>
          <SectionHeader
            title={t('dashboard.recent')}
            actionLabel={t('common.viewAll')}
            onAction={() => go('/sales')}
          />
          <Card padded={false} style={{ paddingHorizontal: 15, paddingVertical: 4 }}>
            {recent.length ? (
              recent.map((row, index) => (
                <TransactionItem
                  key={row.id}
                  row={row}
                  showDivider={index < recent.length - 1}
                  onPress={() => {
                    if (row.kind === 'expense') go('/expenses');
                    else if (row.kind === 'credit' || row.kind === 'payment')
                      go('/customers');
                    else go('/sales');
                  }}
                />
              ))
            ) : (
              <View style={styles.emptyRecent}>
                <Text style={[styles.emptyRecentText, { color: colors.muted }]}>
                  {t('dashboard.noTransactions')}
                </Text>
              </View>
            )}
          </Card>
        </View>
      </FadeIn>

      <SaleForm visible={showSale} onClose={() => setShowSale(false)} />
      <ExpenseForm visible={showExpense} onClose={() => setShowExpense(false)} />
      <CustomerForm
        visible={showCustomer}
        onClose={() => setShowCustomer(false)}
      />
      <ProductForm visible={showProduct} onClose={() => setShowProduct(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
  },
  greeting: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  shopName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  langText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  themeButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
  },
  dateText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0EA06A',
  },
  hero: {
    marginTop: 12,
    borderRadius: 24,
    padding: 16,
    overflow: 'hidden',
  },
  heroCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.09)',
    top: -80,
    right: -40,
  },
  heroCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.07)',
    bottom: -60,
    left: 30,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 100,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginTop: 9,
    lineHeight: 24,
    maxWidth: 230,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
    maxWidth: 220,
  },
  heroMic: {
    marginRight: -22,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  heroCtaText: {
    color: '#1558C9',
    fontSize: 11.5,
    fontWeight: '800',
  },
  heroHint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 9.5,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  statSub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  lowStock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  lowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lowTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  lowNames: {
    fontSize: 10.5,
    marginTop: 2,
  },
  chartCard: {
    marginTop: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  chartSub: {
    fontSize: 11,
    marginTop: 2,
  },
  chartTotal: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  chartFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 9.5,
    fontWeight: '600',
    marginRight: 5,
  },
  reportLink: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 12,
  },
  emptyRecent: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyRecentText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
