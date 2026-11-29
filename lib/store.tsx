import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { createDemoData, createEmptyData } from './demoData';
import { translate } from './i18n';
import type {
  AppData,
  CreditType,
  CustomerInput,
  ExpenseInput,
  Language,
  ProductInput,
  Sale,
  SaleInput,
  Settings,
} from './types';

const STORAGE_KEY = 'voicedukaan:data:v1';

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

type Action =
  | { type: 'HYDRATE'; data: AppData }
  | { type: 'ADD_SALE'; input: SaleInput; id: string; creditId: string }
  | { type: 'UPDATE_SALE'; id: string; input: SaleInput; creditId: string }
  | { type: 'DELETE_SALE'; id: string }
  | { type: 'ADD_CUSTOMER'; input: CustomerInput; id: string }
  | { type: 'UPDATE_CUSTOMER'; id: string; input: CustomerInput }
  | { type: 'DELETE_CUSTOMER'; id: string }
  | {
      type: 'ADD_CREDIT';
      id: string;
      customerId: string;
      creditType: CreditType;
      amount: number;
      note?: string;
      date: string;
    }
  | { type: 'ADD_PRODUCT'; input: ProductInput; id: string }
  | { type: 'UPDATE_PRODUCT'; id: string; input: ProductInput }
  | { type: 'DELETE_PRODUCT'; id: string }
  | { type: 'ADJUST_STOCK'; id: string; delta: number }
  | { type: 'ADD_EXPENSE'; input: ExpenseInput; id: string }
  | { type: 'UPDATE_EXPENSE'; id: string; input: ExpenseInput }
  | { type: 'DELETE_EXPENSE'; id: string }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<Settings> }
  | { type: 'RESET_DEMO' }
  | { type: 'CLEAR_DATA' };

function normalizeSale(input: SaleInput, customers: AppData['customers']): Sale {
  const items = input.items.map((item) => ({
    ...item,
    name: item.name.trim(),
    qty: Math.max(1, Math.round(item.qty)),
    price: Math.max(0, item.price),
  }));
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const customer = input.customerId
    ? customers.find((c) => c.id === input.customerId)
    : undefined;
  return {
    id: '',
    items,
    total,
    paymentMode: input.paymentMode,
    customerId: customer?.id,
    customerName: customer?.name,
    note: input.note,
    date: input.date,
  };
}

function applyStock(sale: Sale, products: AppData['products'], sign: number) {
  return products.map((product) => {
    const item = sale.items.find((i) => i.productId === product.id);
    if (!item) return product;
    return { ...product, stock: Math.max(0, product.stock + sign * item.qty) };
  });
}

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'HYDRATE':
      return action.data;
    case 'ADD_SALE': {
      const sale = normalizeSale(action.input, state.customers);
      sale.id = action.id;
      let credits = state.credits;
      if (sale.paymentMode === 'credit' && sale.customerId) {
        credits = [
          ...credits,
          {
            id: action.creditId,
            customerId: sale.customerId,
            type: 'credit',
            amount: sale.total,
            note: 'Udhaar sale',
            date: sale.date,
          },
        ];
        sale.creditId = action.creditId;
      }
      return {
        ...state,
        sales: [...state.sales, sale],
        products: applyStock(sale, state.products, -1),
        credits,
      };
    }
    case 'UPDATE_SALE': {
      const existing = state.sales.find((s) => s.id === action.id);
      if (!existing) return state;
      const updated = normalizeSale(action.input, state.customers);
      updated.id = action.id;

      let products = applyStock(existing, state.products, 1);
      let credits = state.credits.filter((c) => c.id !== existing.creditId);

      if (updated.paymentMode === 'credit' && updated.customerId) {
        credits = [
          ...credits,
          {
            id: action.creditId,
            customerId: updated.customerId,
            type: 'credit',
            amount: updated.total,
            note: 'Udhaar sale',
            date: updated.date,
          },
        ];
        updated.creditId = action.creditId;
      }
      products = applyStock(updated, products, -1);
      return {
        ...state,
        sales: state.sales.map((s) => (s.id === action.id ? updated : s)),
        products,
        credits,
      };
    }
    case 'DELETE_SALE': {
      const existing = state.sales.find((s) => s.id === action.id);
      if (!existing) return state;
      return {
        ...state,
        sales: state.sales.filter((s) => s.id !== action.id),
        products: applyStock(existing, state.products, 1),
        credits: state.credits.filter((c) => c.id !== existing.creditId),
      };
    }
    case 'ADD_CUSTOMER':
      return {
        ...state,
        customers: [
          ...state.customers,
          {
            id: action.id,
            name: action.input.name.trim(),
            phone: action.input.phone.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === action.id
            ? { ...c, name: action.input.name.trim(), phone: action.input.phone.trim() }
            : c
        ),
        sales: state.sales.map((s) =>
          s.customerId === action.id
            ? { ...s, customerName: action.input.name.trim() }
            : s
        ),
      };
    case 'DELETE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.filter((c) => c.id !== action.id),
        credits: state.credits.filter((c) => c.customerId !== action.id),
        sales: state.sales.map((s) =>
          s.customerId === action.id ? { ...s, customerId: undefined } : s
        ),
      };
    case 'ADD_CREDIT':
      return {
        ...state,
        credits: [
          ...state.credits,
          {
            id: action.id,
            customerId: action.customerId,
            type: action.creditType,
            amount: action.amount,
            note: action.note,
            date: action.date,
          },
        ],
      };
    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [
          ...state.products,
          {
            id: action.id,
            ...action.input,
            name: action.input.name.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.id
            ? { ...p, ...action.input, name: action.input.name.trim() }
            : p
        ),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.id),
      };
    case 'ADJUST_STOCK':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.id
            ? { ...p, stock: Math.max(0, p.stock + action.delta) }
            : p
        ),
      };
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [
          {
            id: action.id,
            ...action.input,
            description: action.input.description.trim(),
          },
          ...state.expenses,
        ],
      };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === action.id
            ? { ...e, ...action.input, description: action.input.description.trim() }
            : e
        ),
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.id),
      };
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };
    case 'RESET_DEMO':
      return createDemoData();
    case 'CLEAR_DATA':
      return {
        ...createEmptyData(),
        settings: state.settings,
      };
    default:
      return state;
  }
}

function sanitize(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<AppData>;
  if (
    !Array.isArray(data.products) ||
    !Array.isArray(data.sales) ||
    !Array.isArray(data.customers) ||
    !Array.isArray(data.credits) ||
    !Array.isArray(data.expenses)
  ) {
    return null;
  }
  const base = createEmptyData();
  return {
    products: data.products,
    sales: data.sales,
    customers: data.customers,
    credits: data.credits,
    expenses: data.expenses,
    settings: { ...base.settings, ...(data.settings ?? {}) },
  };
}

interface AppContextValue {
  data: AppData;
  hydrated: boolean;
  language: Language;
  t: (key: string, vars?: Record<string, string | number>) => string;
  addSale: (input: SaleInput) => void;
  updateSale: (id: string, input: SaleInput) => void;
  deleteSale: (id: string) => void;
  addCustomer: (input: CustomerInput) => string;
  updateCustomer: (id: string, input: CustomerInput) => void;
  deleteCustomer: (id: string) => void;
  addCredit: (
    customerId: string,
    creditType: CreditType,
    amount: number,
    note?: string,
    date?: string
  ) => void;
  addProduct: (input: ProductInput) => string;
  updateProduct: (id: string, input: ProductInput) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;
  addExpense: (input: ExpenseInput) => void;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  resetDemo: () => void;
  clearData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(reducer, createEmptyData());
  const [hydrated, setHydrated] = useState(false);
  const skipSave = useRef(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (stored) {
          const parsed = sanitize(JSON.parse(stored));
          if (parsed) {
            dispatch({ type: 'HYDRATE', data: parsed });
          } else {
            dispatch({ type: 'HYDRATE', data: createDemoData() });
          }
        } else {
          dispatch({ type: 'HYDRATE', data: createDemoData() });
        }
      } catch {
        if (active) dispatch({ type: 'HYDRATE', data: createDemoData() });
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const handle = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
    }, 150);
    return () => clearTimeout(handle);
  }, [data, hydrated]);

  const language = data.settings.language;

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language]
  );

  const addSale = useCallback((input: SaleInput) => {
    const id = uid('sale');
    const creditId = uid('credit');
    dispatch({ type: 'ADD_SALE', input, id, creditId });
  }, []);

  const addCustomer = useCallback((input: CustomerInput) => {
    const id = uid('cust');
    dispatch({ type: 'ADD_CUSTOMER', input, id });
    return id;
  }, []);

  const addProduct = useCallback((input: ProductInput) => {
    const id = uid('prod');
    dispatch({ type: 'ADD_PRODUCT', input, id });
    return id;
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      hydrated,
      language,
      t,
      addSale,
      updateSale: (id, input) =>
        dispatch({ type: 'UPDATE_SALE', id, input, creditId: uid('credit') }),
      deleteSale: (id) => dispatch({ type: 'DELETE_SALE', id }),
      addCustomer,
      updateCustomer: (id, input) =>
        dispatch({ type: 'UPDATE_CUSTOMER', id, input }),
      deleteCustomer: (id) => dispatch({ type: 'DELETE_CUSTOMER', id }),
      addCredit: (customerId, creditType, amount, note, date) =>
        dispatch({
          type: 'ADD_CREDIT',
          id: uid('credit'),
          customerId,
          creditType,
          amount,
          note,
          date: date ?? new Date().toISOString(),
        }),
      addProduct,
      updateProduct: (id, input) =>
        dispatch({ type: 'UPDATE_PRODUCT', id, input }),
      deleteProduct: (id) => dispatch({ type: 'DELETE_PRODUCT', id }),
      adjustStock: (id, delta) => dispatch({ type: 'ADJUST_STOCK', id, delta }),
      addExpense: (input) =>
        dispatch({ type: 'ADD_EXPENSE', input, id: uid('exp') }),
      updateExpense: (id, input) =>
        dispatch({ type: 'UPDATE_EXPENSE', id, input }),
      deleteExpense: (id) => dispatch({ type: 'DELETE_EXPENSE', id }),
      updateSettings: (settings) =>
        dispatch({ type: 'UPDATE_SETTINGS', settings }),
      resetDemo: () => dispatch({ type: 'RESET_DEMO' }),
      clearData: () => dispatch({ type: 'CLEAR_DATA' }),
    }),
    [data, hydrated, language, t, addSale, addCustomer, addProduct]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
