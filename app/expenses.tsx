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
  ArrowLeft,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from 'lucide-react-native';
import {
  Card,
  Chip,
  EmptyState,
  FadeIn,
  PageHeader,
  Screen,
  SearchField,
  StatCard,
} from '@/components/ui';
import { DonutChart, donutColor } from '@/components/Charts';
import { ExpenseForm } from '@/components/forms/ExpenseForm';
import { FloatingMic } from '@/components/FloatingMic';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import {
  expenseBreakdown,
  monthExpenses,
  sumExpenses,
  todayExpenses,
} from '@/lib/analytics';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { EXPENSE_CATEGORIES, expenseCategoryLabel } from '@/lib/i18n';
import type { Expense } from '@/lib/types';

export default function ExpensesScreen() {
  const { data, t, language, deleteExpense } = useApp();
  const { confirm, showToast } = useFeedback();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const todayList = useMemo(() => todayExpenses(data.expenses), [data.expenses]);
  const monthList = useMemo(() => monthExpenses(data.expenses), [data.expenses]);
  const todayTotal = sumExpenses(todayList);
  const monthTotal = sumExpenses(monthList);

  const breakdown = useMemo(() => expenseBreakdown(monthList), [monthList]);
  const breakdownTotal = breakdown.reduce((sum, item) => sum + item.value, 0);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...data.expenses]
      .filter((expense) => {
        if (category !== 'all' && expense.category !== category) return false;
        if (!needle) return true;
        return (
          expense.description.toLowerCase().includes(needle) ||
          expense.category.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data.expenses, search, category]);

  const remove = async (expense: Expense) => {
    const ok = await confirm({
      title: t('expenses.deleteConfirm'),
      message: `${expense.description} · ${formatCurrency(expense.amount)}`,
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
    });
    if (!ok) return;
    deleteExpense(expense.id);
    showToast(t('expenses.deleted'), 'success');
  };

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
          title={t('expenses.title')}
          subtitle={t('expenses.subtitle')}
          action={
            <Pressable
              onPress={() => {
                setEditing(null);
                setShowForm(true);
              }}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.addButtonText}>{t('common.add')}</Text>
            </Pressable>
          }
        />
      </FadeIn>

      <FadeIn delay={40}>
        <View style={styles.statsRow}>
          <StatCard
            compact
            label={t('expenses.todayTotal')}
            value={formatCurrency(todayTotal)}
            icon={<Receipt size={16} color={colors.red} />}
            tone="red"
            sub={
              <Text style={[styles.sub, { color: colors.muted }]}>
                {todayList.length} {t('reports.transactions')}
              </Text>
            }
          />
          <StatCard
            compact
            label={t('expenses.monthTotal')}
            value={formatCurrency(monthTotal)}
            icon={<Receipt size={16} color={colors.primary} />}
            tone="primary"
          />
          <StatCard
            compact
            label={t('expenses.title')}
            value={String(data.expenses.length)}
            icon={<Receipt size={16} color={colors.purple} />}
            tone="purple"
          />
        </View>
      </FadeIn>

      {breakdown.length ? (
        <FadeIn delay={70}>
          <Card style={{ marginTop: 14 }}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {t('expenses.monthlyBreakdown')}
            </Text>
            <View style={styles.breakdownRow}>
              <DonutChart
                data={breakdown}
                size={124}
                strokeWidth={16}
                centerLabel={t('expenses.monthTotal')}
                centerValue={formatCurrency(monthTotal).replace('₹', '₹')}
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
                      style={[styles.legendLabel, { color: colors.textSecondary }]}
                      numberOfLines={1}
                    >
                      {expenseCategoryLabel(language, item.label)}
                    </Text>
                    <Text style={[styles.legendValue, { color: colors.text }]}>
                      {breakdownTotal > 0
                        ? `${Math.round((item.value / breakdownTotal) * 100)}%`
                        : '0%'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </Card>
        </FadeIn>
      ) : null}

      <FadeIn delay={100}>
        <View style={{ marginTop: 14 }}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder={t('expenses.searchPlaceholder')}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Chip
            label={t('common.all')}
            small
            selected={category === 'all'}
            onPress={() => setCategory('all')}
          />
          {EXPENSE_CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={expenseCategoryLabel(language, cat)}
              small
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>
      </FadeIn>

      <FadeIn delay={130}>
        <View style={styles.listHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {t('expenses.title')}
          </Text>
          <Text style={[styles.listCount, { color: colors.muted }]}>
            {filtered.length}
          </Text>
        </View>

        {filtered.length ? (
          <View style={{ gap: 8 }}>
            {filtered.map((expense) => (
              <Card key={expense.id} padded={false} style={styles.expenseRow}>
                <View style={styles.expenseInner}>
                  <View
                    style={[styles.expenseIcon, { backgroundColor: colors.redSoft }]}
                  >
                    <Receipt size={17} color={colors.red} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.expenseTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {expense.description}
                    </Text>
                    <Text
                      style={[styles.expenseSub, { color: colors.muted }]}
                      numberOfLines={1}
                    >
                      {expenseCategoryLabel(language, expense.category)} ·{' '}
                      {formatDateTime(expense.date)}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 5 }}>
                    <Text style={[styles.expenseAmount, { color: colors.red }]}>
                      −{formatCurrency(expense.amount)}
                    </Text>
                    <View style={styles.rowActions}>
                      <Pressable
                        hitSlop={6}
                        onPress={() => {
                          setEditing(expense);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={13} color={colors.muted} />
                      </Pressable>
                      <Pressable hitSlop={6} onPress={() => remove(expense)}>
                        <Trash2 size={13} color={colors.red} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card>
            <EmptyState
              icon={<Receipt size={26} color={colors.primary} />}
              title={t('expenses.noExpenses')}
              message={t('expenses.voiceHint')}
              action={
                <Pressable
                  onPress={() => setShowForm(true)}
                  style={({ pressed }) => [
                    styles.addButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Plus size={15} color="#FFFFFF" />
                  <Text style={styles.addButtonText}>{t('expenses.add')}</Text>
                </Pressable>
              }
            />
          </Card>
        )}
      </FadeIn>

      <ExpenseForm
        visible={showForm}
        initial={editing}
        onClose={() => {
          setShowForm(false);
          setEditing(null);
        }}
      />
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  sub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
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
  filterRow: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 11,
    paddingRight: 8,
    alignItems: 'center',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  listCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  expenseRow: {
    borderRadius: 15,
  },
  expenseInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
  },
  expenseIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  expenseSub: {
    fontSize: 9.5,
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
  rowActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
