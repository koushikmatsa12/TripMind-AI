import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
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
  CheckCircle2,
} from 'lucide-react';
import { BudgetAnalysis, Expense } from '../../types';

interface BudgetDashboardProps {
  budget: BudgetAnalysis | null;
  expenses: Expense[];
  onAddExpense: (expense: any) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
  currency?: string;
}

const PALETTE = ['#F5BE38', '#E65353', '#456B4E', '#22272E', '#DF9F1C', '#8A580C', '#5C8C67'];

export const BudgetDashboard: React.FC<BudgetDashboardProps> = ({
  budget,
  expenses,
  onAddExpense,
  onDeleteExpense,
  currency = 'INR',
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const activeCurrency = budget?.currency || currency;
  const currSymbol = activeCurrency === 'INR' ? '₹' : activeCurrency === 'EUR' ? '€' : activeCurrency === 'GBP' ? '£' : '$';
  const [formData, setFormData] = useState({
    title: '',
    category: 'food',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!budget) {
    return (
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-4">
        <DollarSign className="w-8 h-8 text-tripmind-yellow mx-auto" />
        <h3 className="text-lg font-black text-tripmind-charcoal-900 dark:text-white">
          No Budget Analysis Yet
        </h3>
        <p className="text-xs text-tripmind-charcoal-500 max-w-sm mx-auto">
          Generate an itinerary to receive itemized lodging, transit, activity, and dining estimates computed by our Budget Intelligence Agent.
        </p>
      </div>
    );
  }

  const chartData = Object.entries(budget.categories || {}).map(([key, item]) => ({
    name: key.replace('_', ' ').toUpperCase(),
    value: item.amount,
  }));

  const totalActual = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const isOverBudget = totalActual > budget.total_budget;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    setIsSubmitting(true);
    try {
      await onAddExpense({
        title: formData.title,
        category: formData.category,
        amount: parseFloat(formData.amount),
        currency: budget.currency || currency,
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
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400">
            Target Budget Ceiling
          </span>
          <div className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white mt-1">
            {currSymbol}{budget.total_budget?.toLocaleString()}{' '}
            <span className="text-xs font-normal text-tripmind-charcoal-400">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-bold text-tripmind-forest dark:text-emerald-400 flex items-center gap-1 mt-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Deterministic Math Check</span>
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400">
            Planned Total Estimate
          </span>
          <div className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white mt-1">
            {currSymbol}{budget.total_estimated_cost?.toLocaleString()}{' '}
            <span className="text-xs font-normal text-tripmind-charcoal-400">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-semibold text-tripmind-charcoal-500 mt-2 block">
            {((budget.total_estimated_cost / budget.total_budget) * 100).toFixed(0)}% of ceiling utilized
          </span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400">
            Logged Actual Expenses
          </span>
          <div className={`text-2xl font-black mt-1 ${isOverBudget ? 'text-tripmind-coral' : 'text-tripmind-charcoal-900 dark:text-white'}`}>
            {currSymbol}{totalActual.toLocaleString()}{' '}
            <span className="text-xs font-normal text-tripmind-charcoal-400">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-semibold text-tripmind-charcoal-500 mt-2 block">
            {expenses.length} actual expense records logged
          </span>
        </div>
      </div>

      {/* Chart & Category Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Donut Chart */}
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
              <span>Category Allocation</span>
            </h3>
            <span className="text-[10px] font-bold text-tripmind-charcoal-400">
              Verified & Estimated Breakdowns
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`${currSymbol}${val.toLocaleString()}`, 'Estimated']}
                  contentStyle={{
                    backgroundColor: '#22272E',
                    borderColor: '#343E4B',
                    borderRadius: '16px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Chips List */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {Object.entries(budget.categories || {}).map(([key, item], idx) => (
              <div
                key={key}
                className="p-3 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                  />
                  <span className="font-bold capitalize text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <span className="font-black text-tripmind-charcoal-900 dark:text-white">
                  {currSymbol}{item.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actual Expenses Logger */}
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-tripmind-coral" />
              <span>Actual Expenses</span>
            </h3>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Expense</span>
            </button>
          </div>

          {/* Add Expense Form Modal/Inline */}
          {showAddForm && (
            <form onSubmit={handleFormSubmit} className="p-4 rounded-2xl bg-tripmind-ivory/70 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Expense Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dinner at Le Relais"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-semibold capitalize"
                  >
                    {['food', 'accommodation', 'transportation', 'activities', 'shopping', 'other'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Amount ({budget.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-full border border-tripmind-ivory-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded-full bg-tripmind-charcoal-900 text-white font-bold text-xs"
                >
                  {isSubmitting ? 'Saving...' : 'Save Record'}
                </button>
              </div>
            </form>
          )}

          {/* Logged Expenses List */}
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {expenses.length > 0 ? (
              expenses.map(exp => (
                <div
                  key={exp.id}
                  className="p-3.5 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-tripmind-charcoal-900 dark:text-white block">
                      {exp.title}
                    </span>
                    <span className="text-[11px] text-tripmind-charcoal-400 capitalize">
                      {exp.category} • {exp.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-black text-sm text-tripmind-charcoal-900 dark:text-white">
                      {currSymbol}{exp.amount?.toFixed(2)}
                    </span>
                    <button
                      onClick={() => onDeleteExpense(exp.id)}
                      className="text-tripmind-charcoal-300 hover:text-tripmind-coral transition-colors"
                      title="Delete expense"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-tripmind-charcoal-400">
                No actual expenses recorded yet. Click "Log Expense" to track on-trip spending.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
