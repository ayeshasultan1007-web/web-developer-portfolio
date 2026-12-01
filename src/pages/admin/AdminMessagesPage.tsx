import { Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../components/common/Toast';
import {
  deleteContactMessage,
  setMessageReadStatus,
  subscribeMessages,
} from '../../services/messagesService';
import type { ContactMessage } from '../../types/portfolio';

type FilterMode = 'all' | 'unread' | 'read';

export function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const unsub = subscribeMessages((data) => {
      setMessages(data);
      setLoading(false);
      setSelected((prev) => (prev ? data.find((m) => m.id === prev.id) || null : null));
    });
    return unsub;
  }, []);

  const unreadCount = useMemo(() => messages.filter((m) => !m.isRead).length, [messages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && m.isRead) return false;
      if (filter === 'read' && !m.isRead) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const handleOpenMessage = async (msg: ContactMessage) => {
    setSelected(msg);
    if (!msg.isRead) {
      try {
        await setMessageReadStatus(msg, true);
      } catch {
        // Non-blocking
      }
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      await setMessageReadStatus(msg, !msg.isRead);
      showToast(msg.isRead ? 'Marked as unread.' : 'Marked as read.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteContactMessage(toDelete.id);
      if (selected?.id === toDelete.id) setSelected(null);
      setToDelete(null);
      showToast('Message deleted.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete message.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Contact Messages"
      subtitle={`Inbox · ${unreadCount} unread of ${messages.length} total messages`}
    >
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender, email, subject, or message..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
          {(['all', 'unread', 'read'] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === mode
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {mode}
              {mode === 'unread' ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Split Inbox View */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Message List */}
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827] lg:col-span-5">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Loading messages...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              No messages match the current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-[620px] overflow-y-auto">
              {filtered.map((msg) => {
                const isSelected = selected?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => void handleOpenMessage(msg)}
                    className={`w-full text-left px-5 py-4 transition-colors ${
                      isSelected
                        ? 'bg-blue-600/15'
                        : msg.isRead
                          ? 'bg-[#111827] hover:bg-[#162033]'
                          : 'bg-blue-950/30 hover:bg-[#162033]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate ${
                          msg.isRead ? 'font-medium text-slate-200' : 'font-bold text-white'
                        }`}
                      >
                        {msg.name}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {msg.createdAt ? msg.createdAt.toLocaleDateString() : 'Just now'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-300 truncate">
                      {msg.subject}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-400 truncate">{msg.message}</p>
                      {!msg.isRead && (
                        <span className="text-[11px] font-semibold text-blue-400 shrink-0">
                          Unread
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Message Detail Pane */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7 min-h-[380px] flex flex-col">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-white">
                    {selected.subject}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    From <span className="font-semibold text-white">{selected.name}</span> &lt;
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-blue-400 hover:underline"
                    >
                      {selected.email}
                    </a>
                    &gt;
                  </p>
                  <p className="mt-1 text-xs text-slate-400 tabular-nums">
                    Received:{' '}
                    {selected.createdAt ? selected.createdAt.toLocaleString() : 'Just now'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggleRead(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    {selected.isRead ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-5 flex-1 text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
                {selected.message}
              </div>

              <div className="mt-6 border-t border-slate-800 pt-4">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Reply via Email
                </a>
              </div>
            </>
          ) : (
            <div className="my-auto text-center text-sm text-slate-400">
              Select a message from the inbox list to read its full contents.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete Message"
        description={`Delete the message "${toDelete?.subject}" from ${toDelete?.name}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setToDelete(null)}
      />
    </AdminLayout>
  );
}
