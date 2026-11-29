import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  FadeIn,
  PageHeader,
  Screen,
  SearchField,
  SectionHeader,
  StatCard,
} from '@/components/ui';
import { ModalSheet } from '@/components/ModalSheet';
import { CustomerForm } from '@/components/forms/CustomerForm';
import { CreditForm } from '@/components/forms/CreditForm';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { customerBalances, totalPending } from '@/lib/analytics';
import { formatCurrency, formatDateTime } from '@/lib/format';
import type { CreditType } from '@/lib/types';

export default function CustomersScreen() {
  const { data, t, deleteCustomer } = useApp();
  const { confirm, showToast } = useFeedback();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [creditType, setCreditType] = useState<CreditType | null>(null);

  const balances = useMemo(
    () => customerBalances(data.customers, data.credits),
    [data.customers, data.credits]
  );
  const pending = useMemo(
    () => totalPending(data.customers, data.credits),
    [data.customers, data.credits]
  );
  const withDues = Object.values(balances).filter((b) => b > 0).length;

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return [...data.customers]
      .filter(
        (customer) =>
          !needle ||
          customer.name.toLowerCase().includes(needle) ||
          customer.phone.includes(needle)
      )
      .sort((a, b) => (balances[b.id] ?? 0) - (balances[a.id] ?? 0));
  }, [data.customers, balances, search]);

  const detailCustomer = data.customers.find((c) => c.id === detailId) ?? null;
  const editingCustomer = data.customers.find((c) => c.id === editingId) ?? null;
  const detailBalance = detailCustomer ? balances[detailCustomer.id] ?? 0 : 0;

  const history = useMemo(() => {
    if (!detailCustomer) return [];
    const creditRows = data.credits
      .filter((entry) => entry.customerId === detailCustomer.id)
      .map((entry) => ({
        id: entry.id,
        kind: entry.type,
        title:
          entry.type === 'credit'
            ? t('customers.creditGiven')
            : t('customers.paymentReceived'),
        note: entry.note,
        amount: entry.amount,
        date: entry.date,
      }));
    const saleRows = data.sales
      .filter((sale) => sale.customerId === detailCustomer.id)
      .map((sale) => ({
        id: sale.id,
        kind: 'sale' as const,
        title: sale.items[0]?.name ?? t('txn.sale'),
        note: sale.items.map((item) => item.name).join(', '),
        amount: sale.total,
        date: sale.date,
      }));
    return [...creditRows, ...saleRows].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [data.credits, data.sales, detailCustomer, t]);

  const remove = async () => {
    if (!detailCustomer) return;
    const ok = await confirm({
      title: t('customers.deleteConfirm'),
      message: detailCustomer.name,
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
    });
    if (!ok) return;
    deleteCustomer(detailCustomer.id);
    setDetailId(null);
    showToast(t('customers.deleted'), 'success');
  };

  return (
    <Screen>
      <FadeIn>
        <PageHeader
          title={t('customers.title')}
          subtitle={t('customers.subtitle')}
          action={
            <Button
              label={t('customers.add')}
              small
              icon={<UserPlus size={15} color="#FFFFFF" />}
              onPress={() => {
                setEditingId(null);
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
            label={t('customers.totalCustomers')}
            value={String(data.customers.length)}
            icon={<Users size={16} color={colors.primary} />}
            tone="primary"
          />
          <StatCard
            compact
            label={t('customers.pendingBalance')}
            value={formatCurrency(pending)}
            icon={<Wallet size={16} color={colors.amber} />}
            tone="amber"
          />
          <StatCard
            compact
            label={t('customers.withDues')}
            value={String(withDues)}
            icon={<HandCoins size={16} color={colors.red} />}
            tone="red"
          />
        </View>
      </FadeIn>

      <FadeIn delay={80}>
        <View style={{ marginTop: 16 }}>
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder={t('customers.searchPlaceholder')}
          />
        </View>
      </FadeIn>

      <FadeIn delay={110}>
        <View style={styles.listHeader}>
          <Text style={[styles.listTitle, { color: colors.text }]}>
            {t('customers.title')}
          </Text>
          <Text style={[styles.listCount, { color: colors.muted }]}>
            {filtered.length}
          </Text>
        </View>

        {filtered.length ? (
          <View style={{ gap: 9 }}>
            {filtered.map((customer) => {
              const balance = balances[customer.id] ?? 0;
              return (
                <Card
                  key={customer.id}
                  padded={false}
                  onPress={() => setDetailId(customer.id)}
                >
                  <View style={styles.customerRow}>
                    <Avatar
                      name={customer.name}
                      size={42}
                      tone={balance > 0 ? 'amber' : 'green'}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.customerName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {customer.name}
                      </Text>
                      <Text style={[styles.customerPhone, { color: colors.muted }]}>
                        {customer.phone || t('customers.phoneOptional')}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Text
                        style={[
                          styles.customerBalance,
                          { color: balance > 0 ? colors.amber : colors.greenDark },
                        ]}
                      >
                        {formatCurrency(balance)}
                      </Text>
                      <Badge
                        label={
                          balance > 0 ? t('customers.dues') : t('customers.cleared')
                        }
                        tone={balance > 0 ? 'amber' : 'green'}
                      />
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card>
            <EmptyState
              icon={<Users size={26} color={colors.primary} />}
              title={t('customers.noCustomers')}
              action={
                <Button
                  label={t('customers.add')}
                  icon={<Plus size={15} color="#FFFFFF" />}
                  onPress={() => setShowForm(true)}
                />
              }
            />
          </Card>
        )}
      </FadeIn>

      <CustomerForm
        visible={showForm}
        initial={editingCustomer}
        onClose={() => {
          setShowForm(false);
          setEditingId(null);
        }}
      />

      <ModalSheet
        visible={!!detailCustomer}
        onClose={() => setDetailId(null)}
        title={detailCustomer?.name ?? t('customers.detail')}
        subtitle={detailCustomer?.phone || t('customers.detail')}
        icon={<User size={20} color={colors.primary} />}
        maxWidth={520}
      >
        {detailCustomer ? (
          <View>
            <View
              style={[
                styles.balanceCard,
                {
                  backgroundColor: detailBalance > 0 ? colors.amberSoft : colors.greenSoft,
                  borderColor: (detailBalance > 0 ? colors.amber : colors.green) + '33',
                },
              ]}
            >
              <View>
                <Text
                  style={[
                    styles.balanceLabel,
                    { color: detailBalance > 0 ? colors.amber : colors.greenDark },
                  ]}
                >
                  {t('customers.pendingBalance')}
                </Text>
                <Text
                  style={[
                    styles.balanceValue,
                    { color: detailBalance > 0 ? colors.amber : colors.greenDark },
                  ]}
                >
                  {formatCurrency(detailBalance)}
                </Text>
              </View>
              <Wallet
                size={30}
                color={detailBalance > 0 ? colors.amber : colors.green}
              />
            </View>

            <View style={styles.detailActions}>
              <Button
                label={t('customers.giveCredit')}
                variant="soft"
                icon={<ArrowUpRight size={15} color={colors.primary} />}
                onPress={() => setCreditType('credit')}
                style={{ flex: 1 }}
              />
              <Button
                label={t('customers.receivePayment')}
                variant="success"
                icon={<ArrowDownLeft size={15} color="#FFFFFF" />}
                onPress={() => setCreditType('payment')}
                style={{ flex: 1.2 }}
              />
            </View>

            <View style={styles.detailMetaRow}>
              <View style={styles.detailMetaItem}>
                <Phone size={13} color={colors.muted} />
                <Text style={[styles.detailMetaText, { color: colors.muted }]}>
                  {detailCustomer.phone || '—'}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setEditingId(detailCustomer.id);
                  setShowForm(true);
                }}
                style={styles.metaLink}
              >
                <Pencil size={13} color={colors.primary} />
                <Text style={[styles.metaLinkText, { color: colors.primary }]}>
                  {t('common.edit')}
                </Text>
              </Pressable>
              <Pressable onPress={remove} style={styles.metaLink}>
                <Trash2 size={13} color={colors.red} />
                <Text style={[styles.metaLinkText, { color: colors.red }]}>
                  {t('common.delete')}
                </Text>
              </Pressable>
            </View>

            <SectionHeader title={t('customers.history')} />
            {history.length ? (
              <View>
                {history.map((row, index) => {
                  const positive = row.kind === 'payment' || row.kind === 'sale';
                  const tone =
                    row.kind === 'credit'
                      ? colors.amber
                      : row.kind === 'payment'
                        ? colors.green
                        : colors.primary;
                  const bg =
                    row.kind === 'credit'
                      ? colors.amberSoft
                      : row.kind === 'payment'
                        ? colors.greenSoft
                        : colors.primarySoft;
                  const Icon =
                    row.kind === 'credit'
                      ? ArrowUpRight
                      : row.kind === 'payment'
                        ? ArrowDownLeft
                        : HandCoins;
                  return (
                    <View
                      key={`${row.kind}-${row.id}`}
                      style={[
                        styles.historyRow,
                        index < history.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: colors.border,
                        },
                      ]}
                    >
                      <View style={[styles.historyIcon, { backgroundColor: bg }]}>
                        <Icon size={15} color={tone} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[styles.historyTitle, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {row.title}
                        </Text>
                        <Text
                          style={[styles.historyDate, { color: colors.muted }]}
                          numberOfLines={1}
                        >
                          {formatDateTime(row.date)}
                        </Text>
                      </View>
                      <Text style={[styles.historyAmount, { color: tone }]}>
                        {positive ? '+' : '−'}
                        {formatCurrency(row.amount)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={[styles.emptyHistory, { color: colors.muted }]}>
                {t('customers.noHistory')}
              </Text>
            )}
          </View>
        ) : null}
      </ModalSheet>

      <CreditForm
        visible={!!creditType && !!detailCustomer}
        onClose={() => setCreditType(null)}
        customer={detailCustomer}
        type={creditType ?? 'credit'}
        balance={detailBalance}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: 9,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  listCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
  },
  customerName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  customerPhone: {
    fontSize: 10.5,
    marginTop: 2,
  },
  customerBalance: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  balanceCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  balanceValue: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginTop: 2,
  },
  detailActions: {
    flexDirection: 'row',
    gap: 9,
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  detailMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  detailMetaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  metaLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaLinkText: {
    fontSize: 11,
    fontWeight: '700',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  historyDate: {
    fontSize: 9.5,
    marginTop: 2,
  },
  historyAmount: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  emptyHistory: {
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 22,
  },
});
