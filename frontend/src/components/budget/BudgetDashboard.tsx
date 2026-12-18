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

const PALETTE = ['#FF385C', '#222222', '#008A05', '#0EA5E9', '#8B5CF6', '#F59E0B', '#717171'];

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
      <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
        <DollarSign className="w-8 h-8 text-[#FF385C] mx-auto" />
        <h3 className="text-lg font-bold text-[#222222] dark:text-white">
          No Budget Analysis Yet
        </h3>
        <p className="text-xs text-[#717171] dark:text-zinc-400 max-w-sm mx-auto">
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
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400">
            Target Budget Ceiling
          </span>
          <div className="text-2xl font-bold text-[#222222] dark:text-white mt-1">
            {currSymbol}{budget.total_budget?.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#717171]">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-semibold text-[#008A05] dark:text-emerald-400 flex items-center gap-1 mt-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Deterministic Math Check</span>
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400">
            Planned Total Estimate
          </span>
          <div className="text-2xl font-bold text-[#222222] dark:text-white mt-1">
            {currSymbol}{budget.total_estimated_cost?.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#717171]">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400 mt-2 block">
            {((budget.total_estimated_cost / budget.total_budget) * 100).toFixed(0)}% of ceiling utilized
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171] dark:text-zinc-400">
            Logged Actual Expenses
          </span>
          <div className={`text-2xl font-bold mt-1 ${isOverBudget ? 'text-[#FF385C]' : 'text-[#222222] dark:text-white'}`}>
            {currSymbol}{totalActual.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#717171]">{budget.currency}</span>
          </div>
          <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400 mt-2 block">
            {expenses.length} actual expense records logged
          </span>
        </div>
      </div>

      {/* Chart & Category Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Donut Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#222222] dark:text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#FF385C]" />
              <span>Category Allocation</span>
            </h3>
            <span className="text-[11px] font-medium text-[#717171]">
              Verified &amp; Estimated Breakdowns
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
                    backgroundColor: '#222222',
                    borderColor: '#3F3F46',
                    borderRadius: '12px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: '600',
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
                className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                  />
                  <span className="font-semibold capitalize text-[#222222] dark:text-zinc-200">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <span className="font-bold text-[#222222] dark:text-white">
                  {currSymbol}{item.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actual Expenses Logger */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#222222] dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#FF385C]" />
              <span>Actual Expenses</span>
            </h3>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Expense</span>
            </button>
          </div>

          {/* Add Expense Form Modal/Inline */}
          {showAddForm && (
            <form onSubmit={handleFormSubmit} className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Expense Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Thali at LMB Johari Bazaar"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white text-xs font-medium capitalize"
                  >
                    {['food', 'accommodation', 'transportation', 'activities', 'shopping', 'other'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Amount ({budget.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#222222] dark:text-zinc-200 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white text-xs font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-1.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#717171]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded-full bg-[#222222] hover:bg-black text-white font-semibold text-xs transition-colors"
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
                  className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#222222] dark:text-white block">
                      {exp.title}
                    </span>
                    <span className="text-[11px] text-[#717171] capitalize">
                      {exp.category} • {exp.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[#222222] dark:text-white">
                      {currSymbol}{exp.amount?.toFixed(2)}
                    </span>
                    <button
                      onClick={() => onDeleteExpense(exp.id)}
                      className="text-[#B0B0B0] hover:text-[#FF385C] transition-colors"
                      title="Delete expense"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-xs text-[#717171]">
                No actual expenses recorded yet. Click "Log Expense" to track on-trip spending.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
