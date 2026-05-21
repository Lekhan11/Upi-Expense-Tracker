import { Transaction } from '../types';
import { api } from '../api/transactions';
import { storage } from './storage';

export const syncManager = {
  // Get count of unsynced transactions
  getUnsyncedCount: async (transactions: Transaction[]): Promise<number> => {
    const syncedIds = await storage.getSyncedIds();
    return transactions.filter((t) => !syncedIds.includes(t.id)).length;
  },

  // Check if a specific transaction has been synced
  isSynced: async (id: string): Promise<boolean> => {
    const syncedIds = await storage.getSyncedIds();
    return syncedIds.includes(id);
  },

  // Manual sync: upload all unsynced transactions
  syncAll: async (transactions: Transaction[]) => {
    const syncedIds = await storage.getSyncedIds();
    const unsynced = transactions.filter((t) => !syncedIds.includes(t.id));

    if (unsynced.length === 0) {
      return { synced_count: 0, failed_count: 0, results: [] };
    }

    const result = await api.syncBatch(unsynced);

    const successIds = result.results
      .filter((r) => r.status === 'synced')
      .map((r) => r.local_id);
    await storage.addSyncedIds(successIds);

    return result;
  },
};