import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Plus,
  Trash2,
  AlertCircle,
  PieChart as PieIcon,
  ShieldCheck,
} from 'lucide-react';
import { BudgetAnalysis, Expense } from '../../types';

interface BudgetDashboardProps {
  budget: BudgetAnalysis;
  expenses: Expense[];
  onAddExpense: (expense: any) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
}

const COLORS = ['#0d9488', '#0284c7', '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export const BudgetDashboard: React.FC<BudgetDashboardProps> = ({
  budget,
  expenses,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const chartData = Object.entries(budget.categories || {}).map(([key, item]) => ({
    name: key.replace('_', ' ').toUpperCase(),
    value: item.amount,
  }));

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    setIsSubmitting(true);
    try {
      await onAddExpense({
        title: formData.title,
        category: formData.category,
        amount: parseFloat(formData.amount),
        currency: budget.currency || 'USD',
        date: formData.date,
        notes: formData.notes,
      });
      setFormData({
        title: '',
        category: 'food',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      setShowAddForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Total Budget</span>
            <DollarSign className="w-4 h-4 text-teal-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            ${budget.total_budget.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">Target limit configured</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Planned Itinerary Cost</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            ${budget.total_estimated_cost.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {budget.utilization_percentage}% of total budget
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Actual Logged Expenses</span>
            <CreditCard className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            ${budget.actual_spending_total.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">{expenses.length} transaction(s) recorded</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>Remaining Budget</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div
            className={`mt-2 text-2xl font-extrabold ${
              budget.actual_remaining_budget >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
            }`}
          >
            ${budget.actual_remaining_budget.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {budget.actual_remaining_budget >= 0 ? 'Available surplus' : 'Budget overrun'}
          </div>
        </div>
      </div>

      {/* Breakdown Chart & Category Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Donut Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-teal-600" />
            <span>Estimated Cost by Category</span>
          </h4>

          {chartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`$${val.toFixed(2)}`, 'Cost']}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              Generate an itinerary to view category breakdown
            </div>
          )}
        </div>

        {/* Category Details Table */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Planned Breakdown</h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {Object.entries(budget.categories || {}).map(([key, cat]) => (
                <div key={key} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      {key.replace('_', ' ')}
                    </span>
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">
                      {cat.price_status}
                    </span>
                    <p className="text-[11px] text-slate-400">{cat.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      ${cat.amount.toFixed(2)}
                    </span>
                    <p className="text-[10px] text-slate-400">${cat.per_day.toFixed(2)} / day</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actual Expenses Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Actual Trip Expenses</h4>
            <p className="text-xs text-slate-400">Track and verify real receipts during travel</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Expense</span>
          </button>
        </div>

        {/* Add Expense Form */}
        {showAddForm && (
          <form onSubmit={handleFormSubmit} className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Title (e.g. Dinner, Taxi)"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              required
            />
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="food">Food & Dining</option>
              <option value="local_transport">Local Transport</option>
              <option value="accommodation">Accommodation</option>
              <option value="activities">Activities & Tickets</option>
              <option value="shopping">Shopping</option>
              <option value="miscellaneous">Miscellaneous</option>
            </select>
            <input
              type="number"
              step="0.01"
              placeholder="Amount ($)"
              value={formData.amount}
              onChange={e => setFormData({ ...formData, amount: e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              required
            />
            <input
              type="date"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              required
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Add Record'}
            </button>
          </form>
        )}

        {/* Expenses List */}
        {expenses.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {expenses.map(exp => (
              <div key={exp.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{exp.title}</span>
                  <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 capitalize">
                    {exp.category.replace('_', ' ')}
                  </span>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {exp.date} • Paid by {exp.user_name || 'Traveler'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    ${exp.amount.toFixed(2)}
                  </span>
                  <button
                    onClick={() => onDeleteExpense(exp.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                    title="Delete expense"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            No expenses logged yet. Add actual receipts above to reconcile against your budget.
          </div>
        )}
      </div>
    </div>
  );
};
