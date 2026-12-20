import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Send,
  ThumbsUp,
  Shield,
  Copy,
  Check,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { ActivityVoteSummary, GroupMember, TripComment } from '../../types';

interface GroupWorkspaceProps {
  tripId: string;
  members: GroupMember[];
  comments: TripComment[];
  votes?: ActivityVoteSummary[];
  invitationToken?: string;
  onInvite: (email: string, role: string) => Promise<{ invitation_link: string }>;
  onAddComment: (content: string) => Promise<void>;
  onVote?: (activityId: string, vote: number) => Promise<void>;
}

export const GroupWorkspace: React.FC<GroupWorkspaceProps> = ({
  tripId,
  members,
  comments,
  votes = [],
  invitationToken,
  onInvite,
  onAddComment,
  onVote,
}) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [copiedLink, setCopiedLink] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);

  const formatMemberLabel = (userId: string) => {
    if (!userId) return 'Traveler';
    if (userId.includes('@')) return userId.split('@')[0];
    if (userId.length > 16) return `Traveler • ${userId.slice(-6).toUpperCase()}`;
    return userId;
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setGroupError(null);
    setIsInviting(true);
    try {
      const res = await onInvite(inviteEmail, inviteRole);
      const fullUrl = `${window.location.origin}${res.invitation_link}`;
      setCopiedLink(fullUrl);
      setInviteEmail('');
    } catch (err: any) {
      setGroupError(err.message || 'Unable to generate invitation link.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyLink = async () => {
    const linkToCopy = copiedLink || (invitationToken ? `${window.location.origin}/join/${invitationToken}` : '');
    if (!linkToCopy) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(linkToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = linkToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      setGroupError('Copy failed. Please select and copy the link manually.');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setGroupError(null);
    setIsPostingComment(true);
    try {
      await onAddComment(commentContent.trim());
      setCommentContent('');
    } catch (err: any) {
      setGroupError(err.message || 'Unable to post message.');
    } finally {
      setIsPostingComment(false);
    }
  };

  return (
    <div className="space-y-4">
      {groupError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-[#FF385C] flex items-center justify-between"
        >
          <span>{groupError}</span>
          <button
            type="button"
            onClick={() => setGroupError(null)}
            className="font-bold text-sm px-2"
            aria-label="Dismiss error"
          >
            &times;
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Members & Invite */}
        <div className="space-y-6 lg:col-span-1">
          {/* Invite Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
            <h3 className="text-base font-bold text-[#222222] dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#FF385C]" />
              <span>Invite Collaborators</span>
            </h3>

            <form onSubmit={handleInviteSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Friend or Family Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="friend@example.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Access Permission
                </label>
                <select
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white capitalize focus:outline-none focus:border-[#222222]"
                >
                  <option value="editor">Editor (Can edit &amp; vote)</option>
                  <option value="viewer">Viewer (Read-only)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isInviting}
                className="w-full py-2.5 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-xs hover:bg-black dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
              >
                {isInviting ? 'Generating Invitation...' : 'Send Invitation'}
              </button>
            </form>

            {/* Quick Copy Link */}
            {(copiedLink || invitationToken) && (
              <div className="pt-3 border-t border-[#EBEBEB] dark:border-zinc-800">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400 block mb-1.5">
                  Shareable Invite Link
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={copiedLink || (invitationToken ? `${window.location.origin}/join/${invitationToken}` : '')}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-[11px] font-mono text-[#717171] dark:text-zinc-300 truncate"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="p-2 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white transition-colors"
                    title="Copy link"
                  >
                    {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Members List */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#222222] dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#008A05] dark:text-emerald-400" />
                <span>Trip Members</span>
              </h3>
              <span className="text-xs font-medium text-[#717171] dark:text-zinc-400">{members.length} Active</span>
            </div>

            <div className="divide-y divide-[#EBEBEB] dark:divide-zinc-800">
              {members.map(member => (
                <div key={member.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-[#222222] dark:text-white block">
                      {formatMemberLabel(member.user_id)}
                    </span>
                    <span className="text-[11px] text-[#717171] dark:text-zinc-400">
                      Joined {new Date(member.joined_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 border border-[#EBEBEB] dark:border-zinc-700 capitalize">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Discussion Feed */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 lg:col-span-2 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#222222] dark:text-white flex items-center gap-2 mb-4">
              <MessageSquare className="w-4 h-4 text-[#FF385C]" />
              <span>Group Discussion &amp; Activity Notes</span>
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {comments.length > 0 ? (
                comments.map(c => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#222222] dark:text-white">{formatMemberLabel(c.user_id)}</span>
                      <span className="text-[11px] font-normal text-[#717171] dark:text-zinc-400 font-mono">
                        {new Date(c.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#222222] dark:text-zinc-300 leading-relaxed">
                      {c.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center text-xs text-[#717171] dark:text-zinc-400">
                  No discussion messages yet. Start the conversation with your fellow travelers!
                </div>
              )}
            </div>
          </div>

          {/* Post Message Input Form */}
          <form onSubmit={handleCommentSubmit} className="pt-4 border-t border-[#EBEBEB] dark:border-zinc-800 flex items-center gap-2">
            <input
              type="text"
              required
              placeholder="Suggest a museum, restaurant, or travel note..."
              value={commentContent}
              onChange={e => setCommentContent(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white"
            />
            <button
              type="submit"
              disabled={isPostingComment}
              className="p-2.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white transition-colors disabled:opacity-50"
              title="Post comment"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
