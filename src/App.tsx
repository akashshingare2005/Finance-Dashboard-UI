import { useEffect, useMemo, useState } from 'react';
import { initialTransactions } from './data/mockData';
import {
  formatCurrency,
  formatDate,
  getCategoryBreakdown,
  getInsights,
  getMonthlyBalanceTrend,
  getSummary,
  searchMatches,
  sortTransactions,
} from './utils/finance';
import { Role, SortKey, Transaction, TransactionType } from './types';

const roles: Role[] = ['viewer', 'admin'];
const categories = ['All', ...new Set(initialTransactions.map((entry) => entry.category))];
const typeFilters: Array<'all' | TransactionType> = ['all', 'income', 'expense'];

const storageKey = 'finance-dashboard-transactions';
const roleKey = 'finance-dashboard-role';
const themeKey = 'finance-dashboard-theme';

const readStoredTransactions = () => {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return initialTransactions;
    const parsed = JSON.parse(stored) as Transaction[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialTransactions;
  } catch (error) {
    return initialTransactions;
  }
};

const readStoredRole = () => {
  try {
    const stored = localStorage.getItem(roleKey);
    return stored === 'admin' ? 'admin' : 'viewer';
  } catch (error) {
    return 'viewer';
  }
};

const readStoredTheme = () => {
  try {
    return localStorage.getItem(themeKey) === 'dark';
  } catch (error) {
    return false;
  }
};

const emptyForm = {
  id: '',
  date: new Date().toISOString().slice(0, 10),
  amount: '',
  category: 'Salary',
  type: 'expense' as TransactionType,
  description: '',
  merchant: '',
};

const App = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(readStoredTransactions);
  const [role, setRole] = useState<Role>(readStoredRole);
  const [darkMode, setDarkMode] = useState(readStoredTheme);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(roleKey, role);
  }, [role]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(themeKey, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const filteredTransactions = useMemo(() => {
    const matches = transactions.filter((transaction) => {
      const searchOk = searchMatches(transaction, searchTerm);
      const typeOk = typeFilter === 'all' || transaction.type === typeFilter;
      const categoryOk = categoryFilter === 'All' || transaction.category === categoryFilter;
      return searchOk && typeOk && categoryOk;
    });

    return sortTransactions(matches, sortBy);
  }, [transactions, searchTerm, typeFilter, categoryFilter, sortBy]);

  const summary = getSummary(filteredTransactions);
  const balanceTrend = getMonthlyBalanceTrend(transactions);
  const breakdown = getCategoryBreakdown(transactions);
  const insights = getInsights(transactions);

  const resetForm = () => {
    setFormState(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingId(transaction.id);
    setFormState({
      id: transaction.id,
      date: transaction.date,
      amount: transaction.amount.toString(),
      category: transaction.category,
      type: transaction.type,
      description: transaction.description,
      merchant: transaction.merchant,
    });
  };

  const handleDelete = (id: string) => {
    setTransactions((current) => current.filter((transaction) => transaction.id !== id));
    if (editingId === id) resetForm();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextTransaction: Transaction = {
      id: editingId ?? `txn-${crypto.randomUUID()}`,
      date: formState.date,
      amount: Number(formState.amount),
      category: formState.category,
      type: formState.type,
      description: formState.description,
      merchant: formState.merchant,
    };

    setTransactions((current) => {
      if (editingId) {
        return current.map((transaction) => (transaction.id === editingId ? nextTransaction : transaction));
      }
      return [nextTransaction, ...current];
    });

    resetForm();
  };

  const categoryOptions = [...new Set(transactions.map((transaction) => transaction.category))];

  return (
    <div className="app-shell">
      <aside className="sidebar card">
        <div>
          <div className="brand-mark">FD</div>
          <p className="eyebrow">Finance Dashboard UI</p>
          <h1>Clear money view for a fast decision making flow.</h1>
          <p className="muted">
            Built as an internship-ready frontend demo with mock data, role switching, charts, and strong responsive
            layout behavior.
          </p>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-chip active">Overview</span>
          <span className="nav-chip">Transactions</span>
          <span className="nav-chip">Insights</span>
        </nav>

        <div className="sidebar-footer">
          <div>
            <div className="label">Selected role</div>
            <strong>{role === 'admin' ? 'Admin can edit data' : 'Viewer has read-only access'}</strong>
          </div>
          <button className="ghost-button" onClick={() => setDarkMode((value) => !value)} type="button">
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar card">
          <div>
            <p className="eyebrow">Dashboard overview</p>
            <h2>Financial clarity, designed to feel calm and useful.</h2>
          </div>

          <div className="toolbar">
            <label className="field-inline">
              <span>Role</span>
              <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
                {roles.map((item) => (
                  <option key={item} value={item}>
                    {item[0].toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            <button className="ghost-button" onClick={() => setTransactions(initialTransactions)} type="button">
              Reset data
            </button>
          </div>
        </header>

        <section className="stats-grid">
          <article className="card stat-card accent">
            <span className="label">Total balance</span>
            <strong>{formatCurrency(summary.balance)}</strong>
            <p className="muted">Net position after current filtered set</p>
          </article>
          <article className="card stat-card">
            <span className="label">Income</span>
            <strong>{formatCurrency(summary.income)}</strong>
            <p className="muted">Money coming in this period</p>
          </article>
          <article className="card stat-card">
            <span className="label">Expenses</span>
            <strong>{formatCurrency(summary.expenses)}</strong>
            <p className="muted">Tracked outgoing spend</p>
          </article>
          <article className="card stat-card">
            <span className="label">Savings rate</span>
            <strong>{summary.savingsRate}%</strong>
            <p className="muted">Higher is better for the month</p>
          </article>
        </section>

        <section className="dashboard-grid">
          <article className="card panel wide-panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Time trend</p>
                <h3>Balance movement by month</h3>
              </div>
              <div className="mini-pill">{balanceTrend.length} months</div>
            </div>
            <BalanceChart data={balanceTrend} />
          </article>

          <article className="card panel">
            <div className="panel-head">
              <div>
                <p className="eyebrow">Spending breakdown</p>
                <h3>Where expenses are going</h3>
              </div>
            </div>
            <CategoryChart data={breakdown} />
          </article>
        </section>

        <section className="dashboard-grid transaction-layout">
          <article className="card panel transaction-panel">
            <div className="panel-head wrap-head">
              <div>
                <p className="eyebrow">Transactions</p>
                <h3>Search, filter, and sort activity</h3>
              </div>
              <div className="toolbar compact-toolbar">
                <input
                  className="search-input"
                  placeholder="Search transaction, merchant, amount..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as 'all' | TransactionType)}>
                  {typeFilters.map((item) => (
                    <option key={item} value={item}>
                      {item === 'all' ? 'All types' : item[0].toUpperCase() + item.slice(1)}
                    </option>
                  ))}
                </select>
                <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortKey)}>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="amount-high">Amount: high to low</option>
                  <option value="amount-low">Amount: low to high</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Merchant</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th className="align-right">Amount</th>
                    {role === 'admin' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((transaction) => (
                      <tr key={transaction.id}>
                        <td>{formatDate(transaction.date)}</td>
                        <td>
                          <strong>{transaction.merchant}</strong>
                          <div className="row-note">{transaction.description}</div>
                        </td>
                        <td>{transaction.category}</td>
                        <td>
                          <span className={`type-chip ${transaction.type}`}>{transaction.type}</span>
                        </td>
                        <td className={`align-right amount ${transaction.type}`}>
                          {transaction.type === 'expense' ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </td>
                        {role === 'admin' && (
                          <td>
                            <div className="row-actions">
                              <button className="text-button" onClick={() => handleEdit(transaction)} type="button">
                                Edit
                              </button>
                              <button className="text-button danger" onClick={() => handleDelete(transaction.id)} type="button">
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={role === 'admin' ? 6 : 5}>
                        <div className="empty-state">
                          <h4>No matching transactions</h4>
                          <p>Try changing the filters, clearing the search, or resetting the data.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <div className="side-column">
            <article className="card panel insight-panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Insights</p>
                  <h3>Simple observations from the data</h3>
                </div>
              </div>

              <div className="insight-list">
                <InsightItem
                  title="Highest spending category"
                  value={insights.topCategory ? `${insights.topCategory.category} · ${formatCurrency(insights.topCategory.amount)}` : 'None yet'}
                />
                <InsightItem
                  title="Monthly comparison"
                  value={insights.monthlyComparison >= 0 ? `Up ${formatCurrency(insights.monthlyComparison)} vs previous month` : `Down ${formatCurrency(Math.abs(insights.monthlyComparison))} vs previous month`}
                />
                <InsightItem
                  title="Largest expense"
                  value={insights.largestExpense ? `${insights.largestExpense.merchant} · ${formatCurrency(insights.largestExpense.amount)}` : 'No expense found'}
                />
                <InsightItem
                  title="Net cash flow"
                  value={insights.netCashFlow >= 0 ? `Positive ${formatCurrency(insights.netCashFlow)}` : `Negative ${formatCurrency(Math.abs(insights.netCashFlow))}`}
                />
              </div>
            </article>

            {role === 'admin' && (
              <article className="card panel form-panel">
                <div className="panel-head">
                  <div>
                    <p className="eyebrow">Admin tools</p>
                    <h3>{editingId ? 'Edit transaction' : 'Add transaction'}</h3>
                  </div>
                </div>

                <form className="transaction-form" onSubmit={handleSubmit}>
                  <label>
                    Date
                    <input
                      type="date"
                      value={formState.date}
                      onChange={(event) => setFormState((current) => ({ ...current, date: event.target.value }))}
                      required
                    />
                  </label>
                  <label>
                    Amount
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formState.amount}
                      onChange={(event) => setFormState((current) => ({ ...current, amount: event.target.value }))}
                      placeholder="320"
                      required
                    />
                  </label>
                  <label>
                    Type
                    <select
                      value={formState.type}
                      onChange={(event) => setFormState((current) => ({ ...current, type: event.target.value as TransactionType }))}
                    >
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                  </label>
                  <label>
                    Category
                    <input
                      list="category-list"
                      value={formState.category}
                      onChange={(event) => setFormState((current) => ({ ...current, category: event.target.value }))}
                      placeholder="Food"
                      required
                    />
                  </label>
                  <label>
                    Merchant
                    <input
                      value={formState.merchant}
                      onChange={(event) => setFormState((current) => ({ ...current, merchant: event.target.value }))}
                      placeholder="Vendor name"
                      required
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      rows={3}
                      value={formState.description}
                      onChange={(event) => setFormState((current) => ({ ...current, description: event.target.value }))}
                      placeholder="Add a short note"
                      required
                    />
                  </label>
                  <datalist id="category-list">
                    {categoryOptions.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                  <div className="form-actions">
                    <button className="primary-button" type="submit">
                      {editingId ? 'Save changes' : 'Add transaction'}
                    </button>
                    <button className="ghost-button" type="button" onClick={resetForm}>
                      Clear
                    </button>
                  </div>
                </form>
              </article>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

const InsightItem = ({ title, value }: { title: string; value: string }) => (
  <div className="insight-item">
    <span className="label">{title}</span>
    <strong>{value}</strong>
  </div>
);

const BalanceChart = ({ data }: { data: Array<{ month: string; label: string; balance: number; income: number; expenses: number }> }) => {
  if (data.length === 0) {
    return <EmptyChart label="No trend data yet" />;
  }

  const values = data.map((point) => point.balance);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = max - min || 1;
  const width = 860;
  const height = 300;
  const padding = 28;
  const step = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;

  const points = data
    .map((point, index) => {
      const x = padding + index * step;
      const y = height - padding - ((point.balance - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="chart-card">
      <svg viewBox={`0 0 ${width} ${height}`} className="line-chart" role="img" aria-label="Monthly balance trend chart">
        {[0, 1, 2, 3].map((line) => (
          <line
            key={line}
            x1={padding}
            x2={width - padding}
            y1={padding + ((height - padding * 2) / 3) * line}
            y2={padding + ((height - padding * 2) / 3) * line}
            stroke="currentColor"
            strokeOpacity="0.1"
          />
        ))}
        <polyline fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" points={points} />
        {data.map((point, index) => {
          const x = padding + index * step;
          const y = height - padding - ((point.balance - min) / range) * (height - padding * 2);
          return <circle key={point.month} cx={x} cy={y} r="5" fill="currentColor" />;
        })}
      </svg>
      <div className="chart-legend">
        {data.map((point) => (
          <div key={point.month}>
            <strong>{point.label}</strong>
            <span>{formatCurrency(point.balance)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const CategoryChart = ({ data }: { data: Array<{ category: string; amount: number }> }) => {
  if (data.length === 0) {
    return <EmptyChart label="No spending categories yet" />;
  }

  const total = data.reduce((sum, entry) => sum + entry.amount, 0);
  const size = 260;
  const stroke = 28;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const palette = ['#7c5cff', '#ff8f5a', '#16b98b', '#f4c657', '#e55b7f', '#48b7ff', '#8f6af4'];

  return (
    <div className="donut-layout">
      <svg viewBox={`0 0 ${size} ${size}`} className="donut-chart" role="img" aria-label="Spending breakdown chart">
        <circle cx={size / 2} cy={size / 2} r={radius} className="donut-track" strokeWidth={stroke} />
        {data.map((entry, index) => {
          const dash = (entry.amount / total) * circumference;
          const circle = (
            <circle
              key={entry.category}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              className="donut-segment"
              stroke={palette[index % palette.length]}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
            />
          );
          offset += dash;
          return circle;
        })}
        <text x="50%" y="48%" textAnchor="middle" className="donut-value">
          {formatCurrency(total)}
        </text>
        <text x="50%" y="58%" textAnchor="middle" className="donut-label">
          Total spend
        </text>
      </svg>

      <div className="legend-list">
        {data.map((entry, index) => (
          <div className="legend-row" key={entry.category}>
            <span className="legend-swatch" style={{ backgroundColor: palette[index % palette.length] }} />
            <div>
              <strong>{entry.category}</strong>
              <span>
                {formatCurrency(entry.amount)} · {Math.round((entry.amount / total) * 100)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const EmptyChart = ({ label }: { label: string }) => (
  <div className="empty-chart">
    <div className="empty-ring" />
    <p>{label}</p>
  </div>
);

export default App;