import React, { useState, useEffect } from 'react';
import {
  Users,
  CreditCard,
  ArrowRight,
  CheckCircle2,
  QrCode,
  DollarSign,
  TrendingDown,
  TrendingUp,
  X,
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { GroupSplitLedger, DebtSettlement } from '../../types';
import { api } from '../../services/api';

interface GroupExpenseSplitWidgetProps {
  tripId: string;
  isReadOnly?: boolean;
}

export const GroupExpenseSplitWidget: React.FC<GroupExpenseSplitWidgetProps> = ({ tripId, isReadOnly = false }) => {
  const [ledger, setLedger] = useState<GroupSplitLedger | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeUpiModal, setActiveUpiModal] = useState<DebtSettlement | null>(null);
  const [settlingKey, setSettlingKey] = useState<string | null>(null);

  useEffect(() => {
    fetchLedger();
  }, [tripId]);

  const fetchLedger = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getGroupSplits(tripId);
      setLedger(data);
    } catch (err: any) {
      setError(err.message || 'Failed to calculate group debt settlements');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkSettled = async (s: DebtSettlement) => {
    const key = `${s.from_user_id}-${s.to_user_id}`;
    setSettlingKey(key);
    try {
      await api.recordSettlement(tripId, s.from_user_id, s.to_user_id, s.amount);
      await fetchLedger();
    } catch (err: any) {
      alert(err.message || 'Failed to record settlement');
    } finally {
      setSettlingKey(null);
      setActiveUpiModal(null);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3 shadow-warm-sm">
        <div className="w-8 h-8 border-3 border-tripmind-yellow border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
          Simplifying group debt balances & UPI transfer links...
        </p>
      </div>
    );
  }

  if (error || !ledger) {
    return (
      <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-coral/20 space-y-3">
        <p className="text-xs font-bold text-tripmind-coral">{error || 'Unable to compute group balances'}</p>
        <button
          onClick={fetchLedger}
          className="px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white text-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  const currSymbol = ledger.currency === 'INR' ? '₹' : '$';
  const balancesList = Object.values(ledger.member_balances);

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-yellow-100 dark:bg-tripmind-yellow-900/40 border border-tripmind-yellow-300 dark:border-tripmind-yellow-700/50 text-tripmind-charcoal-900 dark:text-tripmind-yellow-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Users className="w-3.5 h-3.5 text-tripmind-coral" />
            <span>Splitwise-Style Group Debt Engine</span>
          </div>
          <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
            Shared Expenses & Instant Settlements
          </h3>
          <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-0.5">
            Deterministic graph minimization algorithm resolves multi-party debts with the absolute minimum cash transfers.
          </p>
        </div>

        <div className="sm:text-right">
          <span className="text-xs font-bold uppercase tracking-wider text-tripmind-charcoal-400">
            Total Group Spending
          </span>
          <div className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white mt-0.5">
            {currSymbol}{ledger.total_group_spending.toLocaleString()}{' '}
            <span className="text-xs font-normal text-tripmind-charcoal-400">{ledger.currency}</span>
          </div>
        </div>
      </div>

      {/* Member Net Balances Grid */}
      <div>
        <h4 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-tripmind-coral" />
          <span>Member Net Balance Ledger</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {balancesList.map(b => {
            const isCreditor = b.net_balance > 0.01;
            const isDebtor = b.net_balance < -0.01;

            return (
              <div
                key={b.user_id}
                className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-base text-tripmind-charcoal-900 dark:text-white">
                    {b.user_name}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isCreditor
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : isDebtor
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-400'
                        : 'bg-tripmind-ivory text-tripmind-charcoal-500 dark:bg-tripmind-charcoal-800'
                    }`}
                  >
                    {isCreditor ? 'Owed Money' : isDebtor ? 'Owes Money' : 'Settled'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400 pt-1 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800">
                  <div>
                    <span className="text-[10px] text-tripmind-charcoal-400 block">Total Paid</span>
                    <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                      {currSymbol}{b.total_paid.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-tripmind-charcoal-400 block">Fair Share</span>
                    <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                      {currSymbol}{b.total_owed.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase">
                    Net Balance
                  </span>
                  <span
                    className={`text-sm font-black flex items-center gap-1 ${
                      isCreditor ? 'text-emerald-600 dark:text-emerald-400' : isDebtor ? 'text-rose-600 dark:text-rose-400' : 'text-tripmind-charcoal-600'
                    }`}
                  >
                    {isCreditor && <TrendingUp className="w-3.5 h-3.5" />}
                    {isDebtor && <TrendingDown className="w-3.5 h-3.5" />}
                    {isCreditor ? `+${currSymbol}${b.net_balance.toLocaleString()}` : `${currSymbol}${b.net_balance.toLocaleString()}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optimized Debt Settlements */}
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
            <span>Optimal Settlement Transfers ({ledger.settlements.length})</span>
          </h4>
          <span className="text-[10px] font-bold text-tripmind-forest dark:text-emerald-400">
            Min-Cash-Flow Verified
          </span>
        </div>

        {ledger.settlements.length > 0 ? (
          <div className="space-y-3">
            {ledger.settlements.map((s, idx) => {
              const sKey = `${s.from_user_id}-${s.to_user_id}`;
              const isProcessing = settlingKey === sKey;

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    s.is_settled
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 opacity-70'
                      : 'bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow font-black text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </div>

                    <div className="text-xs space-y-0.5">
                      <div className="font-bold text-sm text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
                        <span>{s.from_user_name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-tripmind-coral" />
                        <span>{s.to_user_name}</span>
                      </div>
                      <p className="text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 text-[11px]">
                        Pay direct via UPI or cash settlement
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-base font-black text-tripmind-charcoal-900 dark:text-white">
                      {currSymbol}{s.amount.toLocaleString()}
                    </span>

                    {!s.is_settled && s.upi_link && (
                      <button
                        onClick={() => setActiveUpiModal(s)}
                        className="px-3 py-1.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 text-xs font-black shadow-warm-sm hover:scale-105 active:scale-95 flex items-center gap-1.5 transition-all"
                      >
                        <QrCode className="w-3.5 h-3.5 text-tripmind-coral" />
                        <span>Pay UPI</span>
                      </button>
                    )}

                    {!s.is_settled ? (
                      <button
                        onClick={() => handleMarkSettled(s)}
                        disabled={isProcessing}
                        className="px-3 py-1.5 rounded-full border border-tripmind-charcoal-300 dark:border-tripmind-charcoal-600 text-xs font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50"
                      >
                        {isProcessing ? 'Saving...' : 'Mark Paid'}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Settled</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-tripmind-charcoal-500">
            All expenses are currently balanced and settled! No outstanding debt transactions required.
          </div>
        )}
      </div>

      {/* UPI QR Code Payment Modal */}
      {activeUpiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 p-6 space-y-4 shadow-warm-xl text-center">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-coral">
                Instant UPI Transfer
              </span>
              <button
                onClick={() => setActiveUpiModal(null)}
                className="p-1.5 rounded-full hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-800"
              >
                <X className="w-4 h-4 text-tripmind-charcoal-400" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
                Pay {activeUpiModal.to_user_name}
              </h3>
              <div className="text-3xl font-black text-tripmind-charcoal-900 dark:text-white mt-2">
                ₹{activeUpiModal.amount.toLocaleString()}
              </div>
              <p className="text-[11px] text-tripmind-charcoal-400 mt-1">
                VPA: <span className="font-mono font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">{activeUpiModal.upi_payee_vpa}</span>
              </p>
            </div>

            {/* Visual QR Code Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-white border-2 border-dashed border-tripmind-yellow-400 flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-36 h-36 text-tripmind-charcoal-950" />
              <span className="text-[10px] font-bold text-tripmind-charcoal-600">
                Scan with Google Pay, PhonePe, or Paytm
              </span>
            </div>

            {/* Mobile Deep Link CTA */}
            <div className="space-y-2 pt-2">
              <a
                href={activeUpiModal.upi_link || '#'}
                className="w-full py-3 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-md flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all"
              >
                <span>Open in UPI App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={() => handleMarkSettled(activeUpiModal)}
                className="w-full py-2.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 hover:bg-emerald-500 hover:text-white transition-all"
              >
                Mark as Paid Once Transferred
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

