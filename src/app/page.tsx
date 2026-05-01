'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import styles from './page.module.css';

// Type definitions
interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

const CATEGORIES = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Other'];

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters and sorting
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<string>('date_desc');

  // Form State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterCategory !== 'All') params.append('category', filterCategory);
      params.append('sort', sortOrder);

      const res = await fetch(`/api/expenses?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch expenses');
      
      const data = await res.json();
      if (data.success) {
        setExpenses(data.data);
      } else {
        throw new Error(data.error || 'Failed to fetch expenses');
      }
    } catch (err: any) {
      console.error(err);
      // Don't show error for fetch to keep UI clean, or show a toast in a real app
    } finally {
      setLoading(false);
    }
  }, [filterCategory, sortOrder]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setError(null);
    setSubmitting(true);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be a positive number.');
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parsedAmount,
          category,
          description,
          date,
          idempotencyKey,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to add expense');
      }

      // Reset form on success
      setAmount('');
      setDescription('');
      setCategory(CATEGORIES[0]);
      setDate(new Date().toISOString().split('T')[0]);
      setIdempotencyKey(crypto.randomUUID()); // New key for next request

      // Refresh list
      fetchExpenses();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className={styles.container}>
      <header className={`${styles.header} animate-fade-in`}>
        <h1 className={styles.title}>Expense Tracker</h1>
        <p className={styles.subtitle}>Manage your finances with clarity and ease.</p>
      </header>

      <aside className={`${styles.sidebar} animate-fade-in`}>
        <div className="glass-panel">
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Add New Expense</h2>
          
          <form onSubmit={handleSubmit}>
            {error && <div className={styles.errorText}>{error}</div>}
            
            <div className={styles.formGroup}>
              <label htmlFor="amount">Amount (₹)</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0.01"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="description">Description</label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Lunch, Taxi, etc."
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className={`btn btn-primary`} 
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Adding...' : 'Add Expense'}
            </button>
          </form>
        </div>
      </aside>

      <main className={`${styles.main} animate-fade-in`} style={{ animationDelay: '0.1s' }}>
        <div className="glass-panel">
          <div className={styles.controls}>
            <div className={styles.filterGroup}>
              <label htmlFor="filterCategory">Filter:</label>
              <select
                id="filterCategory"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            
            <div className={styles.filterGroup}>
              <label htmlFor="sortOrder">Sort:</label>
              <select
                id="sortOrder"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="date_desc">Newest First</option>
                <option value="date_asc">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        <div className={styles.summary}>
          <span className={styles.summaryTitle}>Total Expenses</span>
          <span className={styles.summaryTotal}>₹{totalAmount.toFixed(2)}</span>
        </div>

        <div className={styles.expenseList}>
          {loading ? (
            <div className={styles.emptyState}>Loading expenses...</div>
          ) : expenses.length === 0 ? (
            <div className={styles.emptyState}>No expenses found. Add one to get started!</div>
          ) : (
            expenses.map((expense) => (
              <div key={expense._id} className={styles.expenseItem}>
                <div className={styles.expenseDetails}>
                  <span className={styles.expenseCategory}>{expense.category}</span>
                  <span className={styles.expenseDescription}>{expense.description}</span>
                  <span className={styles.expenseDate}>
                    {new Date(expense.date).toLocaleDateString(undefined, { 
                      year: 'numeric', month: 'short', day: 'numeric' 
                    })}
                  </span>
                </div>
                <div className={styles.expenseAmount}>
                  ₹{expense.amount.toFixed(2)}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
