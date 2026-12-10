import { MessageSquare, Calendar, Pencil } from 'lucide-react';
import { formatLeadService } from '../constants/services';

const STAGES = [
  { key: 'New', accent: 'border-t-blue-500', badge: 'bg-blue-50 text-blue-700' },
  { key: 'Contacted', accent: 'border-t-amber-500', badge: 'bg-amber-50 text-amber-700' },
  { key: 'Qualified', accent: 'border-t-purple-500', badge: 'bg-purple-50 text-purple-700' },
  { key: 'Converted', accent: 'border-t-emerald-500', badge: 'bg-emerald-50 text-emerald-700' },
  { key: 'Lost', accent: 'border-t-rose-500', badge: 'bg-rose-50 text-rose-700' },
];

export const getFollowUpStatus = (dateStr, leadStatus) => {
  if (!dateStr || leadStatus === 'Converted' || leadStatus === 'Lost') return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);

  if (due < today) return { label: 'Overdue', cls: 'bg-red-50 text-red-700 border-red-200' };
  if (due.getTime() === today.getTime()) {
    return { label: 'Due Today', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  return null;
};

export default function KanbanBoard({
  leads,
  onStatusChange,
  onEdit,
  onOpenNotes,
}) {
  const handleDragStart = (e, leadId) => {
    e.dataTransfer.setData('text/plain', leadId);
  };

  const handleDrop = (e, targetStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain');
    if (leadId) {
      onStatusChange(leadId, targetStage);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {STAGES.map((stage) => {
        const stageLeads = leads.filter((l) => l.status === stage.key);

        return (
          <div
            key={stage.key}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, stage.key)}
            className={`bg-slate-100/80 rounded-xl border border-slate-200 border-t-4 ${stage.accent} p-3 flex flex-col min-h-[140px] md:min-h-[360px]`}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-slate-800">{stage.key}</h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${stage.badge}`}>
                {stageLeads.length}
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {stageLeads.map((lead) => {
                const reminder = getFollowUpStatus(lead.nextFollowUpDate, lead.status);
                return (
                  <div
                    key={lead._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead._id)}
                    className="bg-white rounded-lg border border-slate-200 p-3 shadow-xs hover:shadow-sm transition-shadow cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{lead.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {lead.company || lead.email}
                        </p>
                      </div>
                      <button
                        onClick={() => onEdit(lead)}
                        title="Edit Lead"
                        className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">{lead.phone}</p>
                    <span className="mt-1.5 inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                      {formatLeadService(lead)}
                    </span>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      {reminder ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${reminder.cls}`}
                        >
                          <Calendar className="w-3 h-3" />
                          {reminder.label}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">{lead.source}</span>
                      )}

                      <button
                        onClick={() => onOpenNotes(lead)}
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {lead.notes?.length || 0}
                      </button>
                    </div>
                  </div>
                );
              })}

              {stageLeads.length === 0 && (
                <div className="h-24 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
                  Drop lead here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
