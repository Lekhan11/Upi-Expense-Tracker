import { create } from 'zustand';
import { Transaction, TransactionFilter, Summary, SyncResult, Category } from '../types';
import { storage } from '../services/storage';
import { categorize } from '../utils/categorizer';

interface TransactionState {
  transactions: Transaction[];
  summary: Summary | null;
  isLoading: boolean;
  isSyncing: boolean;
  syncProgress: { synced: number; total: number } | null;
  filter: TransactionFilter;
  activeTab: Category | 'All';

  // Actions
  addTransaction: (txn: Omit<Transaction, 'id' | 'category'>) => Promise<void>;
  loadTransactions: () => Promise<void>;
  setFilter: (filter: Partial<TransactionFilter>) => void;
  resetFilter: () => void;
  setActiveTab: (tab: Category | 'All') => void;
  syncToServer: () => Promise<SyncResult | null>;
  deleteTransaction: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  summary: null,
  isLoading: false,
  isSyncing: false,
  syncProgress: null,
  filter: {},
  activeTab: 'All',

  addTransaction: async (txn) => {
    console.log('addTransaction called:', JSON.stringify(txn));
    const category = categorize(txn.raw_text, txn.receiver);
    const newTxn: Transaction = {
      ...txn,
      id: Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
      category,
    };

    try {
      await storage.addTransaction(newTxn);
      console.log('addTransaction saved to storage:', newTxn.id, newTxn.amount, newTxn.receiver);
    } catch (e) {
      console.error('addTransaction FAILED to save to storage:', e);
    }
    set((state) => ({
      transactions: [newTxn, ...state.transactions],
    }));
    console.log('addTransaction done. Total transactions in store:', get().transactions.length);
  },

  loadTransactions: async () => {
    set({ isLoading: true });
    const txns = await storage.getTransactions();
    console.log('loadTransactions: loaded', txns.length, 'transactions from storage');
    set({ transactions: txns, isLoading: false });
  },

  setFilter: (filter) => {
    set((state) => ({ filter: { ...state.filter, ...filter } }));
  },

  resetFilter: () => {
    set({ filter: {} });
  },

  setActiveTab: (tab) => {
    set({ activeTab: tab });
  },

  syncToServer: async () => {
    const { transactions } = get();
    const syncedIds = await storage.getSyncedIds();
    const unsynced = transactions.filter((t) => !syncedIds.includes(t.id));

    if (unsynced.length === 0) return null;

    set({ isSyncing: true, syncProgress: { synced: 0, total: unsynced.length } });

    try {
      const { api } = await import('../api/transactions');
      const result = await api.syncBatch(unsynced);

      // Track synced IDs locally
      const successIds = result.results
        .filter((r) => r.status === 'synced')
        .map((r) => r.local_id);
      await storage.addSyncedIds(successIds);

      set({ isSyncing: false, syncProgress: null });
      return result;
    } catch (error) {
      set({ isSyncing: false, syncProgress: null });
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    await storage.deleteTransaction(id);
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
  },
}));