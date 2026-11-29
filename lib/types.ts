export type Language = 'hi' | 'en';
export type ThemeMode = 'light' | 'dark';

export type PaymentMode = 'cash' | 'upi' | 'credit';

export interface SaleItem {
  productId?: string;
  name: string;
  qty: number;
  price: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  total: number;
  paymentMode: PaymentMode;
  customerId?: string;
  customerName?: string;
  note?: string;
  date: string;
  creditId?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

export type CreditType = 'credit' | 'payment';

export interface CreditEntry {
  id: string;
  customerId: string;
  type: CreditType;
  amount: number;
  note?: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockAt: number;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface Settings {
  shopName: string;
  ownerName: string;
  shopCategory: string;
  language: Language;
  theme: ThemeMode;
  voiceReplies: boolean;
}

export interface AppData {
  products: Product[];
  sales: Sale[];
  customers: Customer[];
  credits: CreditEntry[];
  expenses: Expense[];
  settings: Settings;
}

export interface SaleInput {
  items: SaleItem[];
  paymentMode: PaymentMode;
  customerId?: string;
  note?: string;
  date: string;
}

export interface ExpenseInput {
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface ProductInput {
  name: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockAt: number;
}

export interface CustomerInput {
  name: string;
  phone: string;
}
