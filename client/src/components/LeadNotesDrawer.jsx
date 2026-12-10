import { useState } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';

export default function LeadNotesDrawer({ lead, onClose, onAddNote }) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!lead) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await onAddNote(lead._id, text.trim());
      setText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{lead.name}</h2>
            <p className="text-xs text-slate-500">
              {lead.company || lead.email} • {lead.phone}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {lead.notes?.length ? (
            lead.notes.map((note, idx) => (
              <div key={note._id || idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{note.text}</p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-60" />
              <p className="text-sm">No follow-up notes yet.</p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a follow-up note..."
            className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={submitting || !text.trim()}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
