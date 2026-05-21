import apiClient from './client';
import { Transaction, TransactionFilter, Summary, SyncResult } from '../types';

export const api = {
  // Create a single transaction on the server
  createTransaction: async (txn: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const { data } = await apiClient.post('/api/transactions', txn);
    return data;
  },

  // Get transactions with optional filters
  getTransactions: async (filters?: TransactionFilter): Promise<{ transactions: Transaction[]; total: number }> => {
    const params: Record<string, string> = {};
    if (filters?.startDate) params.start_date = filters.startDate;
    if (filters?.endDate) params.end_date = filters.endDate;
    if (filters?.category) params.category = filters.category;
    if (filters?.source) params.source = filters.source;

    const { data } = await apiClient.get('/api/transactions', { params });
    return data;
  },

  // Get monthly/category summary
  getSummary: async (month?: number, year?: number): Promise<Summary> => {
    const params: Record<string, string> = {};
    if (month) params.month = String(month);
    if (year) params.year = String(year);

    const { data } = await apiClient.get('/api/summary', { params });
    return data;
  },

  // Batch sync unsynced transactions
  syncBatch: async (transactions: Transaction[]): Promise<SyncResult> => {
    const { data } = await apiClient.post('/api/summary/sync/batch', { transactions });
    return data;
  },
};