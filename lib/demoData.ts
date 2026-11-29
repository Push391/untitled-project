import type {
  AppData,
  CreditEntry,
  Customer,
  Expense,
  Product,
  Sale,
  SaleItem,
} from './types';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRODUCTS: Omit<Product, 'createdAt'>[] = [
  { id: 'p1', name: 'Parle-G Biscuit 250g', category: 'Biscuits', purchasePrice: 20, sellingPrice: 25, stock: 42, lowStockAt: 10 },
  { id: 'p2', name: 'Tata Salt 1kg', category: 'Grocery', purchasePrice: 22, sellingPrice: 28, stock: 26, lowStockAt: 8 },
  { id: 'p3', name: 'Amul Butter 500g', category: 'Dairy', purchasePrice: 240, sellingPrice: 265, stock: 11, lowStockAt: 5 },
  { id: 'p4', name: 'Aashirvaad Atta 5kg', category: 'Grocery', purchasePrice: 210, sellingPrice: 245, stock: 17, lowStockAt: 5 },
  { id: 'p5', name: 'Fortune Sunflower Oil 1L', category: 'Grocery', purchasePrice: 130, sellingPrice: 155, stock: 21, lowStockAt: 6 },
  { id: 'p6', name: 'Maggi Noodles 70g', category: 'Snacks', purchasePrice: 12, sellingPrice: 15, stock: 64, lowStockAt: 15 },
  { id: 'p7', name: 'Colgate Toothpaste 100g', category: 'Personal Care', purchasePrice: 75, sellingPrice: 90, stock: 23, lowStockAt: 8 },
  { id: 'p8', name: 'Surf Excel 1kg', category: 'Household', purchasePrice: 95, sellingPrice: 115, stock: 13, lowStockAt: 5 },
  { id: 'p9', name: 'Amul Milk 500ml', category: 'Dairy', purchasePrice: 27, sellingPrice: 30, stock: 38, lowStockAt: 12 },
  { id: 'p10', name: 'Good Day Cashew 100g', category: 'Biscuits', purchasePrice: 25, sellingPrice: 30, stock: 8, lowStockAt: 10 },
  { id: 'p11', name: 'Lays Classic Chips', category: 'Snacks', purchasePrice: 15, sellingPrice: 20, stock: 6, lowStockAt: 10 },
  { id: 'p12', name: 'Rin Detergent Bar', category: 'Household', purchasePrice: 8, sellingPrice: 10, stock: 48, lowStockAt: 10 },
  { id: 'p13', name: 'Coca Cola 750ml', category: 'Beverages', purchasePrice: 30, sellingPrice: 40, stock: 19, lowStockAt: 8 },
  { id: 'p14', name: 'India Gate Basmati Rice 1kg', category: 'Grocery', purchasePrice: 90, sellingPrice: 110, stock: 15, lowStockAt: 5 },
  { id: 'p15', name: 'Dettol Soap 125g', category: 'Personal Care', purchasePrice: 32, sellingPrice: 40, stock: 4, lowStockAt: 6 },
];

const CUSTOMERS: { id: string; name: string; phone: string }[] = [
  { id: 'c1', name: 'Ramesh Kumar', phone: '9876543210' },
  { id: 'c2', name: 'Suresh Patel', phone: '9823456710' },
  { id: 'c3', name: 'Sunita Devi', phone: '9911223344' },
  { id: 'c4', name: 'Mohan Lal', phone: '9765432109' },
  { id: 'c5', name: 'Anita Sharma', phone: '9812345678' },
  { id: 'c6', name: 'Vikram Singh', phone: '9955667788' },
  { id: 'c7', name: 'Pooja Verma', phone: '9700112233' },
  { id: 'c8', name: 'Imran Khan', phone: '9654321098' },
];

const EXPENSE_CATEGORIES = [
  'Stock Purchase',
  'Transport',
  'Tea & Snacks',
  'Electricity',
  'Rent',
  'Salary',
  'Misc',
];

const EXPENSE_NOTES: Record<string, string[]> = {
  'Stock Purchase': ['Wholesale stock refill', 'Biscuit carton purchase', 'Dairy stock purchase'],
  Transport: ['Tempo charges', 'Auto fare for stock', 'Delivery charges'],
  'Tea & Snacks': ['Morning chai', 'Evening snacks', 'Tea for customers'],
  Electricity: ['Shop electricity bill', 'Meter recharge'],
  Rent: ['Monthly shop rent'],
  Salary: ['Helper salary', 'Part-time staff payment'],
  Misc: ['Packaging bags', 'Stationery', 'Cleaning supplies'],
};

function atDate(base: Date, daysAgo: number, hour: number, minute: number) {
  const d = new Date(base);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function createDemoData(): AppData {
  const random = mulberry32(20261129);
  const pick = <T,>(list: T[]): T => list[Math.floor(random() * list.length)];
  const between = (min: number, max: number) =>
    Math.floor(random() * (max - min + 1)) + min;
  const now = new Date();

  const products: Product[] = PRODUCTS.map((p) => ({
    ...p,
    createdAt: atDate(now, 60, 10, 0).toISOString(),
  }));

  const customers: Customer[] = CUSTOMERS.map((c) => ({
    ...c,
    createdAt: atDate(now, 50, 11, 0).toISOString(),
  }));

  const sales: Sale[] = [];
  const credits: CreditEntry[] = [];
  const expenses: Expense[] = [];

  const buildItems = (): SaleItem[] => {
    const count = between(1, 3);
    const chosen = new Set<string>();
    const items: SaleItem[] = [];
    for (let i = 0; i < count; i += 1) {
      const product = pick(products);
      if (chosen.has(product.id)) continue;
      chosen.add(product.id);
      items.push({
        productId: product.id,
        name: product.name,
        qty: between(1, 3),
        price: product.sellingPrice,
      });
    }
    return items.length ? items : [{ productId: products[0].id, name: products[0].name, qty: 1, price: products[0].sellingPrice }];
  };

  for (let daysAgo = 29; daysAgo >= 0; daysAgo -= 1) {
    const count = daysAgo === 0 ? between(7, 9) : between(3, 7);
    for (let i = 0; i < count; i += 1) {
      const items = buildItems();
      const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
      const roll = random();
      const paymentMode = roll < 0.55 ? 'cash' : roll < 0.88 ? 'upi' : 'credit';
      const date = atDate(now, daysAgo, between(9, 20), between(0, 59));
      const sale: Sale = {
        id: `sale-${daysAgo}-${i}-${Math.floor(random() * 100000)}`,
        items,
        total,
        paymentMode,
        date: date.toISOString(),
      };
      if (paymentMode === 'credit') {
        const customer = pick(customers);
        const credit: CreditEntry = {
          id: `credit-${sale.id}`,
          customerId: customer.id,
          type: 'credit',
          amount: total,
          note: 'Udhaar sale',
          date: date.toISOString(),
        };
        sale.customerId = customer.id;
        sale.customerName = customer.name;
        sale.creditId = credit.id;
        credits.push(credit);
      }
      sales.push(sale);
    }
  }

  for (const customer of customers) {
    if (random() < 0.25) {
      const creditTotal = credits
        .filter((c) => c.customerId === customer.id && c.type === 'credit')
        .reduce((sum, c) => sum + c.amount, 0);
      if (creditTotal > 0) {
        const amount = Math.round(creditTotal * (0.2 + random() * 0.35));
        if (amount > 0) {
          credits.push({
            id: `pay-${customer.id}-${Math.floor(random() * 100000)}`,
            customerId: customer.id,
            type: 'payment',
            amount,
            note: 'Cash payment received',
            date: atDate(now, between(1, 12), between(10, 19), between(0, 59)).toISOString(),
          });
        }
      }
    }
  }

  for (let daysAgo = 29; daysAgo >= 0; daysAgo -= 1) {
    const count = daysAgo === 0 ? 2 : between(1, 3);
    for (let i = 0; i < count; i += 1) {
      const category = pick(EXPENSE_CATEGORIES);
      const amount =
        category === 'Rent'
          ? 6000
          : category === 'Salary'
            ? 3000
            : category === 'Stock Purchase'
              ? between(400, 2200)
              : between(40, 400);
      expenses.push({
        id: `exp-${daysAgo}-${i}-${Math.floor(random() * 100000)}`,
        category,
        amount,
        description: pick(EXPENSE_NOTES[category]),
        date: atDate(now, daysAgo, between(8, 19), between(0, 59)).toISOString(),
      });
    }
  }

  return {
    products,
    customers,
    sales,
    credits,
    expenses,
    settings: {
      shopName: 'Sharma Kirana Store',
      ownerName: 'Rajesh Sharma',
      shopCategory: 'Kirana & General Store',
      language: 'hi',
      theme: 'light',
      voiceReplies: true,
    },
  };
}

export function createEmptyData(): AppData {
  return {
    products: [],
    customers: [],
    sales: [],
    credits: [],
    expenses: [],
    settings: {
      shopName: 'My Shop',
      ownerName: 'Shop Owner',
      shopCategory: 'Kirana Store',
      language: 'hi',
      theme: 'light',
      voiceReplies: true,
    },
  };
}
