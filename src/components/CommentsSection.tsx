import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Comment } from '../context/AppContext';
import { Send, MessageSquare, Reply } from 'lucide-react';

interface CommentsSectionProps {
  requestId: string;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ requestId }) => {
  const { comments, addComment, users } = useApp();
  const [content, setContent] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);

  // Filter comments for this request
  const requestComments = comments.filter(c => c.requestId === requestId);

  // Group into root and replies
  const rootComments = requestComments.filter(c => !c.parentId);
  const getReplies = (parentId: string) => requestComments.filter(c => c.parentId === parentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    addComment(requestId, content, replyToId || undefined);
    setContent('');
    setReplyToId(null);
  };

  const handleMentionClick = (userName: string) => {
    setContent(prev => prev + `@${userName} `);
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const CommentBubble = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => {
    return (
      <div className={`p-3 rounded-lg border bg-white border-slate-200/60 dark:bg-slate-900 dark:border-slate-800/80 shadow-sm ${isReply ? 'ml-8 mt-2' : ''}`}>
        <div className="flex justify-between items-start gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white bg-blue-600">
              {comment.user.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{comment.user}</span>
              <span className="ml-1.5 px-1 py-0.2 text-[9px] font-medium rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                {comment.role}
              </span>
            </div>
          </div>
          <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500">
            {formatDate(comment.timestamp)}
          </span>
        </div>

        <p className="text-xs text-slate-755 dark:text-slate-350 leading-relaxed whitespace-pre-line">
          {comment.content}
        </p>

        <div className="flex justify-end gap-3 mt-1 text-[10px]">
          {!isReply && (
            <button
              onClick={() => setReplyToId(comment.id)}
              className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              <Reply className="w-3 h-3" /> Reply
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* List */}
      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
        {rootComments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 border border-dashed border-slate-205 dark:border-slate-800 rounded-lg">
            <MessageSquare className="w-8 h-8 mb-2 text-slate-300" />
            <p className="text-xs">No comments yet. Start the discussion!</p>
          </div>
        ) : (
          rootComments.map(comment => (
            <div key={comment.id} className="space-y-1">
              <CommentBubble comment={comment} />
              {getReplies(comment.id).map(reply => (
                <CommentBubble key={reply.id} comment={reply} isReply />
              ))}
            </div>
          ))
        )}
      </div>

      {/* Mention list */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <span className="text-[10px] text-slate-450">Mention team:</span>
        {users.map(u => (
          <button
            key={u.id}
            type="button"
            onClick={() => handleMentionClick(u.name)}
            className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold transition-colors cursor-pointer"
          >
            @{u.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {replyToId && (
        <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-[10px]">
          <span>Replying to comment thread...</span>
          <button onClick={() => setReplyToId(null)} className="text-rose-500 font-semibold hover:underline">
            Cancel
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={replyToId ? "Type your reply..." : "Ask a question or write a note..."}
          rows={3}
          className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-800 dark:text-slate-200"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Post Comment
          </button>
        </div>
      </form>
    </div>
  );
};
