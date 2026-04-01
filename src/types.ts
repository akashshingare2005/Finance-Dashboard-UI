export type Role = 'viewer' | 'admin';
export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: string;
  date: string;
  amount: number;
  category: string;
  type: TransactionType;
  description: string;
  merchant: string;
};

export type SortKey = 'newest' | 'oldest' | 'amount-high' | 'amount-low';