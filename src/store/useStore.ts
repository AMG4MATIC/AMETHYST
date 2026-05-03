import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: 'income' | 'expense';
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'income' | 'expense';
  amount: number;
  category_id: string | null;
  description: string;
  date: string;
  created_at: string;
  categories?: Category;
}

export interface CryptoAsset {
  id: string;
  user_id: string;
  symbol: string;
  amount: number;
  buy_price_try: number;
  created_at: string;
}

interface AppState {
  categories: Category[];
  transactions: Transaction[];
  cryptoAssets: CryptoAsset[];
  loading: boolean;

  fetchCategories: (userId: string) => Promise<void>;
  addCategory: (userId: string, name: string, type: 'income' | 'expense') => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;

  fetchTransactions: (userId: string) => Promise<void>;
  addTransaction: (userId: string, data: Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'categories'>) => Promise<void>;
  deleteTransaction: (transactionId: string) => Promise<void>;

  fetchCryptoAssets: (userId: string) => Promise<void>;
  addCryptoAsset: (userId: string, data: Omit<CryptoAsset, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  updateCryptoAsset: (assetId: string, data: Partial<Pick<CryptoAsset, 'amount' | 'buy_price_try'>>) => Promise<void>;
  deleteCryptoAsset: (assetId: string) => Promise<void>;

  ensureDefaultCategories: (userId: string) => Promise<void>;
}

const DEFAULT_EXPENSE_CATEGORIES = [
  'KPSS ve Eğitim',
  'Crossland Yakıt/Bakım',
  'Günlük Harcamalar',
];

export const useStore = create<AppState>((set, get) => ({
  categories: [],
  transactions: [],
  cryptoAssets: [],
  loading: false,

  fetchCategories: async (userId: string) => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (data) set({ categories: data });
  },

  addCategory: async (userId: string, name: string, type: 'income' | 'expense') => {
    const { data } = await supabase
      .from('categories')
      .insert({ user_id: userId, name, type, is_default: false })
      .select()
      .maybeSingle();
    if (data) set((s) => ({ categories: [...s.categories, data] }));
  },

  deleteCategory: async (categoryId: string) => {
    await supabase.from('categories').delete().eq('id', categoryId);
    set((s) => ({ categories: s.categories.filter((c) => c.id !== categoryId) }));
  },

  fetchTransactions: async (userId: string) => {
    const { data } = await supabase
      .from('transactions')
      .select('*, categories(*)')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    if (data) set({ transactions: data });
  },

  addTransaction: async (userId: string, data) => {
    const { data: inserted } = await supabase
      .from('transactions')
      .insert({ user_id: userId, ...data })
      .select('*, categories(*)')
      .maybeSingle();
    if (inserted) set((s) => ({ transactions: [inserted, ...s.transactions] }));
  },

  deleteTransaction: async (transactionId: string) => {
    await supabase.from('transactions').delete().eq('id', transactionId);
    set((s) => ({ transactions: s.transactions.filter((t) => t.id !== transactionId) }));
  },

  fetchCryptoAssets: async (userId: string) => {
    const { data } = await supabase
      .from('crypto_assets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (data) set({ cryptoAssets: data });
  },

  addCryptoAsset: async (userId: string, data) => {
    const { data: inserted } = await supabase
      .from('crypto_assets')
      .insert({ user_id: userId, ...data })
      .select()
      .maybeSingle();
    if (inserted) set((s) => ({ cryptoAssets: [...s.cryptoAssets, inserted] }));
  },

  updateCryptoAsset: async (assetId: string, data) => {
    const { data: updated } = await supabase
      .from('crypto_assets')
      .update(data)
      .eq('id', assetId)
      .select()
      .maybeSingle();
    if (updated) {
      set((s) => ({
        cryptoAssets: s.cryptoAssets.map((a) => (a.id === assetId ? updated : a)),
      }));
    }
  },

  deleteCryptoAsset: async (assetId: string) => {
    await supabase.from('crypto_assets').delete().eq('id', assetId);
    set((s) => ({ cryptoAssets: s.cryptoAssets.filter((a) => a.id !== assetId) }));
  },

  ensureDefaultCategories: async (userId: string) => {
    const { categories } = get();
    const existingDefaults = categories.filter((c) => c.is_default && c.type === 'expense');
    if (existingDefaults.length > 0) return;

    const inserts = DEFAULT_EXPENSE_CATEGORIES.map((name) => ({
      user_id: userId,
      name,
      type: 'expense' as const,
      is_default: true,
    }));

    const { data } = await supabase
      .from('categories')
      .insert(inserts)
      .select();
    if (data) {
      set((s) => ({ categories: [...s.categories, ...data] }));
    }
  },
}));
