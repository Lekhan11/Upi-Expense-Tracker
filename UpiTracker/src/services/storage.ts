import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../types';

const KEYS = {
  TRANSACTIONS: '@upi_tracker_transactions',
  SYNCED_IDS: '@upi_tracker_synced_ids',
};

export const storage = {
  getTransactions: async (): Promise<Transaction[]> => {
    try {
      const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addTransaction: async (txn: Transaction): Promise<void> => {
    const txns = await storage.getTransactions();
    txns.unshift(txn); // Add to beginning (newest first)
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txns));
  },

  deleteTransaction: async (id: string): Promise<void> => {
    const txns = await storage.getTransactions();
    const filtered = txns.filter((t) => t.id !== id);
    await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(filtered));
  },

  getSyncedIds: async (): Promise<string[]> => {
    try {
      const data = await AsyncStorage.getItem(KEYS.SYNCED_IDS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addSyncedIds: async (ids: string[]): Promise<void> => {
    const existing = await storage.getSyncedIds();
    const merged = [...new Set([...existing, ...ids])];
    await AsyncStorage.setItem(KEYS.SYNCED_IDS, JSON.stringify(merged));
  },

  clearAllData: async (): Promise<void> => {
    await AsyncStorage.multiRemove([KEYS.TRANSACTIONS, KEYS.SYNCED_IDS]);
  },
};