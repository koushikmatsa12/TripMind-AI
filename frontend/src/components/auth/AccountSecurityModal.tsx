import React, { useState } from 'react';
import { ShieldCheck, KeyRound, LogOut, X, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface AccountSecurityModalProps {
  onClose: () => void;
}

export const AccountSecurityModal: React.FC<AccountSecurityModalProps> = ({ onClose }) => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  if (!user) return null;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setIsUpdating(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      await refreshUser();
      setCurrentPassword('');
      setNewPassword('');
      setStatusMsg('Password updated cleanly. All older sessions have been revoked.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to change password');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRevokeAll = async () => {
    setErrorMsg('');
    setIsRevoking(true);
    try {
      await api.logoutAllSessions();
      logout();
      onClose();
      navigate('/login');
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to revoke active sessions');
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="max-w-md w-full rounded-3xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_24px_60px_rgba(0,0,0,0.28)] overflow-hidden"
      >
        <div className="p-6 border-b border-[#EBEBEB] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/15 text-[#FF385C] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#222222] dark:text-white">
                Account &amp; Security
              </h2>
              <p className="text-[11px] text-[#717171] dark:text-zinc-400">
                @{user.username} · {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close security modal"
            className="p-1.5 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4 text-[#717171]" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Active Protection Summary */}
          <div className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#222222] dark:text-white">
              Credential Encryption
            </span>
            <span className="inline-flex items-center gap-1 text-[#008A05] dark:text-emerald-400 font-semibold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Argon2id + HS256 JWT</span>
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[#008A05] dark:text-emerald-300 text-xs font-medium">
              {statusMsg}
            </div>
          )}

          {/* Change Password Form */}
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#222222] dark:text-white">
              <KeyRound className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Change Password</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#717171] dark:text-zinc-400 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-[#222222] dark:text-white focus:outline-none focus:border-[#222222]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#717171] dark:text-zinc-400 mb-1">
                New Password (8+ chars, letters &amp; numbers)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-[#222222] dark:text-white focus:outline-none focus:border-[#222222]"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full py-2.5 px-4 rounded-full bg-[#222222] hover:bg-black dark:bg-white dark:text-[#222222] text-white font-semibold text-xs transition-colors disabled:opacity-50"
            >
              {isUpdating ? 'Updating password...' : 'Update Password & Rotate Token'}
            </button>
          </form>

          {/* Session Revocation */}
          <div className="pt-4 border-t border-[#EBEBEB] dark:border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#222222] dark:text-white block">
                Revoke All Devices
              </span>
              <span className="text-[11px] text-[#717171] dark:text-zinc-400">
                Invalidates every active JWT immediately.
              </span>
            </div>

            <button
              type="button"
              onClick={handleRevokeAll}
              disabled={isRevoking}
              className="px-4 py-2 rounded-full border border-rose-200 dark:border-rose-900/50 text-[#FF385C] hover:bg-[#FFF8F6] dark:hover:bg-rose-950/30 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isRevoking ? 'Revoking...' : 'Sign out all'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
