import type { CreditEntry, Customer, Expense, Product, Sale } from './types';
import { addDays, dateKey, startOfDay } from './format';

export function saleRevenue(sale: Sale): number {
  return sale.items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export function saleCogs(sale: Sale, products: Product[]): number {
  return sale.items.reduce((sum, item) => {
    const product = item.productId
      ? products.find((p) => p.id === item.productId)
      : undefined;
    return sum + (product ? product.purchasePrice * item.qty : 0);
  }, 0);
}

export function salesInRange(sales: Sale[], start: Date, end: Date): Sale[] {
  const from = startOfDay(start).getTime();
  const to = addDays(startOfDay(end), 1).getTime();
  return sales.filter((sale) => {
    const t = new Date(sale.date).getTime();
    return t >= from && t < to;
  });
}

export function expensesInRange(
  expenses: Expense[],
  start: Date,
  end: Date
): Expense[] {
  const from = startOfDay(start).getTime();
  const to = addDays(startOfDay(end), 1).getTime();
  return expenses.filter((expense) => {
    const t = new Date(expense.date).getTime();
    return t >= from && t < to;
  });
}

export function sumSales(sales: Sale[]): number {
  return sales.reduce((sum, sale) => sum + saleRevenue(sale), 0);
}

export function sumExpenses(expenses: Expense[]): number {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

export function totalCogs(sales: Sale[], products: Product[]): number {
  return sales.reduce((sum, sale) => sum + saleCogs(sale, products), 0);
}

export function todaySales(sales: Sale[]): Sale[] {
  const key = dateKey(new Date());
  return sales.filter((sale) => dateKey(sale.date) === key);
}

export function todayExpenses(expenses: Expense[]): Expense[] {
  const key = dateKey(new Date());
  return expenses.filter((expense) => dateKey(expense.date) === key);
}

export function monthSales(sales: Sale[]): Sale[] {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return salesInRange(sales, start, now);
}

export function monthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return expensesInRange(expenses, start, now);
}

export function customerBalances(
  customers: Customer[],
  credits: CreditEntry[]
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const customer of customers) balances[customer.id] = 0;
  for (const entry of credits) {
    if (balances[entry.customerId] === undefined) continue;
    balances[entry.customerId] +=
      entry.type === 'credit' ? entry.amount : -entry.amount;
  }
  return balances;
}

export function totalPending(
  customers: Customer[],
  credits: CreditEntry[]
): number {
  const balances = customerBalances(customers, credits);
  return Object.values(balances).reduce(
    (sum, value) => sum + Math.max(value, 0),
    0
  );
}

export function isLowStock(product: Product): boolean {
  return product.stock <= product.lowStockAt;
}

export function lowStockProducts(products: Product[]): Product[] {
  return products.filter(isLowStock);
}

export interface DayPoint {
  key: string;
  label: string;
  date: Date;
  value: number;
}

export function salesSeries(
  sales: Sale[],
  days: number,
  labelFn: (date: Date) => string
): DayPoint[] {
  const today = startOfDay(new Date());
  const points: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    const key = dateKey(date);
    const value = sales
      .filter((sale) => dateKey(sale.date) === key)
      .reduce((sum, sale) => sum + saleRevenue(sale), 0);
    points.push({ key, label: labelFn(date), date, value });
  }
  return points;
}

export function monthlySeries(sales: Sale[], months: number): DayPoint[] {
  const now = new Date();
  const points: DayPoint[] = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const value = sumSales(salesInRange(sales, start, end));
    points.push({
      key: `${start.getFullYear()}-${start.getMonth() + 1}`,
      label: start.toLocaleString('en-IN', { month: 'short' }),
      date: start,
      value,
    });
  }
  return points;
}

export function expenseBreakdown(expenses: Expense[]): { label: string; value: number }[] {
  const map = new Map<string, number>();
  for (const expense of expenses) {
    map.set(expense.category, (map.get(expense.category) ?? 0) + expense.amount);
  }
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export interface ProductSales {
  name: string;
  qty: number;
  revenue: number;
}

export function topProducts(sales: Sale[], limit = 5): ProductSales[] {
  const map = new Map<string, ProductSales>();
  for (const sale of sales) {
    for (const item of sale.items) {
      const key = item.name.trim().toLowerCase();
      const current = map.get(key) ?? {
        name: item.name.trim(),
        qty: 0,
        revenue: 0,
      };
      current.qty += item.qty;
      current.revenue += item.qty * item.price;
      map.set(key, current);
    }
  }
  return [...map.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export function salesGrowth(sales: Sale[]): number {
  const today = startOfDay(new Date());
  const yesterday = addDays(today, -1);
  const todayTotal = sumSales(salesInRange(sales, today, today));
  const yesterdayTotal = sumSales(salesInRange(sales, yesterday, yesterday));
  if (yesterdayTotal === 0) return todayTotal > 0 ? 100 : 0;
  return ((todayTotal - yesterdayTotal) / yesterdayTotal) * 100;
}

export interface TransactionRow {
  id: string;
  kind: 'sale' | 'expense' | 'credit' | 'payment';
  title: string;
  subtitle: string;
  amount: number;
  date: string;
}

export function recentTransactions(
  sales: Sale[],
  expenses: Expense[],
  customers: Customer[],
  credits: CreditEntry[],
  limit = 6
): TransactionRow[] {
  const rows: TransactionRow[] = [];
  const customerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? 'Customer';

  for (const sale of sales) {
    rows.push({
      id: `sale-${sale.id}`,
      kind: 'sale',
      title: sale.customerName ?? sale.items[0]?.name ?? 'Sale',
      subtitle: `${sale.items.length} item${sale.items.length > 1 ? 's' : ''} · ${
        sale.paymentMode === 'credit'
          ? 'Credit'
          : sale.paymentMode === 'upi'
            ? 'UPI'
            : 'Cash'
      }`,
      amount: sale.total,
      date: sale.date,
    });
  }
  for (const expense of expenses) {
    rows.push({
      id: `expense-${expense.id}`,
      kind: 'expense',
      title: expense.description || expense.category,
      subtitle: expense.category,
      amount: expense.amount,
      date: expense.date,
    });
  }
  for (const entry of credits) {
    rows.push({
      id: `credit-${entry.id}`,
      kind: entry.type,
      title: customerName(entry.customerId),
      subtitle: entry.type === 'credit' ? 'Credit given' : 'Payment received',
      amount: entry.amount,
      date: entry.date,
    });
  }
  return rows
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}
