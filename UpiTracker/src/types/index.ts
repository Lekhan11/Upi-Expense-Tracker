export interface Transaction {
  id: string;
  amount: number;
  receiver: string;
  category: Category;
  date: string; // ISO string
  source: 'SMS' | 'Notification';
  raw_text: string;
  bank_app: string;
}

export type Category = 'Food' | 'Travel' | 'Bills' | 'Shopping' | 'Entertainment' | 'Others';

export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  category?: Category;
  source?: 'SMS' | 'Notification';
}

export interface Summary {
  monthly_total: number;
  daily_average: number;
  category_breakdown: Record<string, number>;
  total_transactions: number;
  insights: string[];
}

export interface SyncResult {
  synced_count: number;
  failed_count: number;
  results: Array<{ local_id: string; server_id?: string; status: string; error?: string }>;
}