import { SortKey, Transaction } from '../types';

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const formatCurrency = (value: number) => currency.format(value);

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));

export const monthLabel = (value: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(`${value}-01T00:00:00`));

export const sortTransactions = (transactions: Transaction[], sortBy: SortKey) =>
  [...transactions].sort((left, right) => {
    if (sortBy === 'newest') return +new Date(right.date) - +new Date(left.date);
    if (sortBy === 'oldest') return +new Date(left.date) - +new Date(right.date);
    if (sortBy === 'amount-high') return right.amount - left.amount;
    return left.amount - right.amount;
  });

export const getSummary = (transactions: Transaction[]) => {
  const income = transactions.filter((entry) => entry.type === 'income').reduce((sum, entry) => sum + entry.amount, 0);
  const expenses = transactions.filter((entry) => entry.type === 'expense').reduce((sum, entry) => sum + entry.amount, 0);
  return {
    income,
    expenses,
    balance: income - expenses,
    savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
  };
};

export const getMonthlyBalanceTrend = (transactions: Transaction[]) => {
  const byMonth = new Map<string, { income: number; expenses: number }>();

  transactions.forEach((entry) => {
    const key = entry.date.slice(0, 7);
    const current = byMonth.get(key) ?? { income: 0, expenses: 0 };
    current[entry.type === 'income' ? 'income' : 'expenses'] += entry.amount;
    byMonth.set(key, current);
  });

  return [...byMonth.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([month, totals]) => ({
      month,
      label: monthLabel(month),
      balance: totals.income - totals.expenses,
      income: totals.income,
      expenses: totals.expenses,
    }));
};

export const getCategoryBreakdown = (transactions: Transaction[]) => {
  const categories = new Map<string, number>();

  transactions
    .filter((entry) => entry.type === 'expense')
    .forEach((entry) => {
      categories.set(entry.category, (categories.get(entry.category) ?? 0) + entry.amount);
    });

  return [...categories.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((left, right) => right.amount - left.amount);
};

export const getInsights = (transactions: Transaction[]) => {
  const breakdown = getCategoryBreakdown(transactions);
  const monthlyTrend = getMonthlyBalanceTrend(transactions);
  const expenses = transactions.filter((entry) => entry.type === 'expense');
  const income = transactions.filter((entry) => entry.type === 'income');
  const topCategory = breakdown[0];
  const largestExpense = expenses.reduce<Transaction | null>(
    (highest, entry) => (!highest || entry.amount > highest.amount ? entry : highest),
    null,
  );
  const latestMonth = monthlyTrend[monthlyTrend.length - 1];
  const previousMonth = monthlyTrend[monthlyTrend.length - 2];
  const monthlyComparison = latestMonth && previousMonth ? latestMonth.balance - previousMonth.balance : 0;

  return {
    topCategory,
    largestExpense,
    monthlyComparison,
    netCashFlow: income.reduce((sum, entry) => sum + entry.amount, 0) - expenses.reduce((sum, entry) => sum + entry.amount, 0),
  };
};

export const searchMatches = (transaction: Transaction, query: string) => {
  const term = query.trim().toLowerCase();
  if (!term) return true;

  return [transaction.category, transaction.description, transaction.merchant, transaction.amount.toString(), transaction.date, transaction.type]
    .join(' ')
    .toLowerCase()
    .includes(term);
};