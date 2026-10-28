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

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setIsInviting(true);
    try {
      const res = await onInvite(inviteEmail, inviteRole);
      const fullUrl = `${window.location.origin}${res.invitation_link}`;
      setCopiedLink(fullUrl);
      setInviteEmail('');
    } finally {
      setIsInviting(false);
    }
  };

  const handleCopyLink = () => {
    const linkToCopy = copiedLink || (invitationToken ? `${window.location.origin}/join/${invitationToken}` : '');
    if (!linkToCopy) return;
    navigator.clipboard.writeText(linkToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setIsPostingComment(true);
    try {
      await onAddComment(commentContent.trim());
      setCommentContent('');
    } finally {
      setIsPostingComment(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Members & Invite */}
      <div className="space-y-6 lg:col-span-1">
        {/* Invite Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
          <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-tripmind-coral" />
            <span>Invite Collaborators</span>
          </h3>

          <form onSubmit={handleInviteSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                Friend or Family Email
              </label>
              <input
                type="email"
                required
                placeholder="friend@example.com"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1">
                Access Permission
              </label>
              <select
                value={inviteRole}
                onChange={e => setInviteRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold capitalize"
              >
                <option value="editor">Editor (Can edit & vote)</option>
                <option value="viewer">Viewer (Read-only)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isInviting}
              className="w-full py-2.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isInviting ? 'Generating Invitation...' : 'Send Invitation'}
            </button>
          </form>

          {/* Quick Copy Link */}
          {(copiedLink || invitationToken) && (
            <div className="pt-2 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 block mb-1.5">
                Shareable Invite Link
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={copiedLink || (invitationToken ? `${window.location.origin}/join/${invitationToken}` : '')}
                  className="flex-1 px-3 py-1.5 rounded-xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-[11px] font-mono text-tripmind-charcoal-600 truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-2 rounded-xl bg-tripmind-yellow text-tripmind-charcoal-950 hover:scale-105 transition-transform"
                  title="Copy link"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Members List */}
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
              <span>Trip Members</span>
            </h3>
            <span className="text-xs font-bold text-tripmind-charcoal-400">{members.length} Active</span>
          </div>

          <div className="divide-y divide-tripmind-ivory-200 dark:divide-tripmind-charcoal-800">
            {members.map(member => (
              <div key={member.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-tripmind-charcoal-900 dark:text-white block">
                    {member.user_id}
                  </span>
                  <span className="text-[10px] text-tripmind-charcoal-400">
                    Joined {new Date(member.joined_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 capitalize">
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Discussion Feed */}
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm lg:col-span-2 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-black text-tripmind-charcoal-900 dark:text-white flex items-center gap-2 mb-4">
            <MessageSquare className="w-4 h-4 text-tripmind-coral" />
            <span>Group Discussion & Activity Notes</span>
          </h3>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {comments.length > 0 ? (
              comments.map(c => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-tripmind-ivory/60 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-tripmind-charcoal-900 dark:text-white">{c.user_id}</span>
                    <span className="text-[10px] font-normal text-tripmind-charcoal-400 font-mono">
                      {new Date(c.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 font-medium leading-relaxed">
                    {c.content}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-16 text-center text-xs text-tripmind-charcoal-400">
                No discussion messages yet. Start the conversation with your fellow travelers!
              </div>
            )}
          </div>
        </div>

        {/* Post Message Input Form */}
        <form onSubmit={handleCommentSubmit} className="pt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 flex items-center gap-2">
          <input
            type="text"
            required
            placeholder="Suggest a museum, restaurant, or travel note..."
            value={commentContent}
            onChange={e => setCommentContent(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
          />
          <button
            type="submit"
            disabled={isPostingComment}
            className="p-2.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 hover:scale-105 active:scale-95 transition-transform disabled:opacity-50"
            title="Post comment"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
