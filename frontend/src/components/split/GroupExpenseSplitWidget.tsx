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
      <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <div className="w-7 h-7 border-2 border-[#FF385C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-medium text-[#717171] dark:text-zinc-400">
          Simplifying group debt balances &amp; UPI transfer links...
        </p>
      </div>
    );
  }

  if (error || !ledger) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900/50 space-y-3">
        <p className="text-xs font-semibold text-[#FF385C]">{error || 'Unable to compute group balances'}</p>
        <button
          onClick={fetchLedger}
          className="px-4 py-2 rounded-full bg-[#222222] text-white text-xs font-semibold"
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
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 border border-[#FF385C]/20 text-[#FF385C] text-[11px] font-semibold uppercase tracking-wider mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Group Debt Engine</span>
          </div>
          <h3 className="text-xl font-bold text-[#222222] dark:text-white">
            Shared Expenses &amp; Instant Settlements
          </h3>
          <p className="text-xs text-[#717171] dark:text-zinc-400 mt-0.5">
            Deterministic graph minimization algorithm resolves multi-party debts with the minimum number of transfers.
          </p>
        </div>

        <div className="sm:text-right">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171]">
            Total Group Spending
          </span>
          <div className="text-2xl font-bold text-[#222222] dark:text-white mt-0.5">
            {currSymbol}{ledger.total_group_spending.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#717171]">{ledger.currency}</span>
          </div>
        </div>
      </div>

      {/* Member Net Balances Grid */}
      <div>
        <h4 className="text-sm font-bold text-[#222222] dark:text-white mb-3 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#FF385C]" />
          <span>Member Net Balance Ledger</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {balancesList.map(b => {
            const isCreditor = b.net_balance > 0.01;
            const isDebtor = b.net_balance < -0.01;

            return (
              <div
                key={b.user_id}
                className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-[#222222] dark:text-white">
                    {b.user_name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                      isCreditor
                        ? 'bg-emerald-50 text-[#008A05] border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900/50'
                        : isDebtor
                        ? 'bg-rose-50 text-[#FF385C] border border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900/50'
                        : 'bg-[#F7F7F7] text-[#717171] dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {isCreditor ? 'Owed Money' : isDebtor ? 'Owes Money' : 'Settled'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-[#717171] dark:text-zinc-400 pt-2 border-t border-[#EBEBEB] dark:border-zinc-800">
                  <div>
                    <span className="text-[11px] text-[#717171] block">Total Paid</span>
                    <span className="font-semibold text-[#222222] dark:text-white">
                      {currSymbol}{b.total_paid.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#717171] block">Fair Share</span>
                    <span className="font-semibold text-[#222222] dark:text-white">
                      {currSymbol}{b.total_owed.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EBEBEB] dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-semibold text-[#717171] uppercase">
                    Net Balance
                  </span>
                  <span
                    className={`text-sm font-bold flex items-center gap-1 ${
                      isCreditor ? 'text-[#008A05] dark:text-emerald-400' : isDebtor ? 'text-[#FF385C]' : 'text-[#717171]'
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
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold text-[#222222] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#008A05] dark:text-emerald-400" />
            <span>Optimal Settlement Transfers ({ledger.settlements.length})</span>
          </h4>
          <span className="text-[11px] font-semibold text-[#008A05] dark:text-emerald-400">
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
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                    s.is_settled
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 opacity-75'
                      : 'bg-[#F7F7F7] dark:bg-zinc-800/60 border-[#EBEBEB] dark:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#222222] dark:bg-white text-white dark:text-[#222222] font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </div>

                    <div className="text-xs space-y-0.5">
                      <div className="font-bold text-sm text-[#222222] dark:text-white flex items-center gap-2">
                        <span>{s.from_user_name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#FF385C]" />
                        <span>{s.to_user_name}</span>
                      </div>
                      <p className="text-[#717171] dark:text-zinc-400 text-[11px]">
                        Pay direct via UPI or cash settlement
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-base font-bold text-[#222222] dark:text-white">
                      {currSymbol}{s.amount.toLocaleString()}
                    </span>

                    {!s.is_settled && s.upi_link && (
                      <button
                        onClick={() => setActiveUpiModal(s)}
                        className="px-3.5 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Pay UPI</span>
                      </button>
                    )}

                    {!s.is_settled ? (
                      <button
                        onClick={() => handleMarkSettled(s)}
                        disabled={isProcessing}
                        className="px-3.5 py-1.5 rounded-full border border-[#DDDDDD] dark:border-zinc-600 text-xs font-semibold text-[#222222] dark:text-zinc-200 hover:bg-[#008A05] hover:border-[#008A05] hover:text-white transition-colors disabled:opacity-50"
                      >
                        {isProcessing ? 'Saving...' : 'Mark Paid'}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#008A05] dark:text-emerald-400 text-xs font-semibold">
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
          <div className="py-8 text-center text-xs text-[#717171]">
            All expenses are currently balanced and settled! No outstanding debt transactions required.
          </div>
        )}
      </div>

      {/* UPI QR Code Payment Modal */}
      {activeUpiModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 p-6 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.22)] text-center">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF385C]">
                Instant UPI Transfer
              </span>
              <button
                onClick={() => setActiveUpiModal(null)}
                className="p-1.5 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4 text-[#717171]" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#222222] dark:text-white">
                Pay {activeUpiModal.to_user_name}
              </h3>
              <div className="text-3xl font-bold text-[#222222] dark:text-white mt-2">
                ₹{activeUpiModal.amount.toLocaleString()}
              </div>
              <p className="text-[11px] text-[#717171] mt-1">
                VPA: <span className="font-mono font-semibold text-[#222222] dark:text-zinc-200">{activeUpiModal.upi_payee_vpa}</span>
              </p>
            </div>

            {/* Visual QR Code Card */}
            <div className="p-6 rounded-xl bg-[#F7F7F7] border border-[#DDDDDD] flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-36 h-36 text-[#222222]" />
              <span className="text-[11px] font-medium text-[#717171]">
                Scan with Google Pay, PhonePe, or Paytm
              </span>
            </div>

            {/* Mobile Deep Link CTA */}
            <div className="space-y-2 pt-2">
              <a
                href={activeUpiModal.upi_link || '#'}
                className="w-full py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <span>Open in UPI App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={() => handleMarkSettled(activeUpiModal)}
                className="w-full py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-zinc-300 hover:bg-[#008A05] hover:border-[#008A05] hover:text-white transition-colors"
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

