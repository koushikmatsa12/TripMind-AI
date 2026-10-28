import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Send,
  ThumbsUp,
  ThumbsDown,
  Shield,
  Copy,
  Check,
  MessageSquare,
} from 'lucide-react';
import { ActivityVoteSummary, GroupMember, TripComment } from '../../types';

interface GroupWorkspaceProps {
  tripId: string;
  members: GroupMember[];
  comments: TripComment[];
  votes: ActivityVoteSummary[];
  onInvite: (email: string, role: string) => Promise<{ invitation_link: string }>;
  onAddComment: (content: string) => Promise<void>;
  onVote: (activityId: string, vote: number) => Promise<void>;
}

export const GroupWorkspace: React.FC<GroupWorkspaceProps> = ({
  tripId,
  members,
  comments,
  votes,
  onInvite,
  onAddComment,
  onVote,
}) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [copiedLink, setCopiedLink] = useState('');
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Invitation link copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Invite Collaborator Bar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-teal-600" />
          <span>Invite Collaborators to Trip</span>
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          Share trip planning with friends or family. Collaborators can vote on activities, discuss options, and make edits.
        </p>

        <form onSubmit={handleInviteSubmit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            placeholder="friend@example.com"
            value={inviteEmail}
            onChange={e => setInviteEmail(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            required
          />
          <select
            value={inviteRole}
            onChange={e => setInviteRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
          >
            <option value="editor">Editor (Can edit & vote)</option>
            <option value="viewer">Viewer (Read-only & vote)</option>
          </select>
          <button
            type="submit"
            disabled={isInviting}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <span>{isInviting ? 'Generating...' : 'Create Invite'}</span>
          </button>
        </form>

        {copiedLink && (
          <div className="mt-3 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-center justify-between text-xs">
            <span className="truncate mr-2 text-teal-900 dark:text-teal-200 font-mono">{copiedLink}</span>
            <button
              onClick={() => copyToClipboard(copiedLink)}
              className="p-1 rounded bg-teal-600 text-white hover:bg-teal-500 flex items-center gap-1 px-2 flex-shrink-0"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Link</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Members List */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            <span>Trip Collaborators ({members.length})</span>
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {members.map(m => (
              <div key={m.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 font-bold flex items-center justify-center text-xs">
                    {m.full_name?.charAt(0) || m.username?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{m.full_name || m.username}</span>
                    <span className="block text-[11px] text-slate-400">{m.email}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Discussion / Comments Feed */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between h-[420px]">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-500" />
              <span>Trip Discussion ({comments.length})</span>
            </h4>

            <div className="overflow-y-auto max-h-64 space-y-3 pr-1">
              {comments.length > 0 ? (
                comments.map(c => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{c.user_name}</span>
                      <span>{new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200">{c.content}</p>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  No comments yet. Start the conversation with your travel companions!
                </div>
              )}
            </div>
          </div>

          {/* Comment input form */}
          <form onSubmit={handleCommentSubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              placeholder="Ask a question or suggest an idea..."
              value={commentContent}
              onChange={e => setCommentContent(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={isPostingComment || !commentContent.trim()}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
