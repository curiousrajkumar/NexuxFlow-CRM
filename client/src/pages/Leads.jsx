import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Pencil,
  Trash2,
  Download,
  Upload,
  LayoutGrid,
  List,
  Bell,
} from 'lucide-react';
import api from '../api/axios';
import LeadModal from '../components/LeadModal';
import LeadNotesDrawer from '../components/LeadNotesDrawer';
import KanbanBoard, { getFollowUpStatus } from '../components/KanbanBoard';
import { IT_SERVICES, formatLeadService } from '../constants/services';
import { exportLeadsToCsv, parseLeadsCsv } from '../utils/csv';

const STATUSES = ['All', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const SOURCES = ['All', 'Website', 'Social Media', 'Referral', 'Cold Call'];
const SERVICES = ['All', ...IT_SERVICES];

const STATUS_BADGE = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  Qualified: 'bg-purple-50 text-purple-700 border-purple-200',
  Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [dueOnly, setDueOnly] = useState(false);
  const [viewMode, setViewMode] = useState('table');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [activeNotesLead, setActiveNotesLead] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importBanner, setImportBanner] = useState('');
  const fileInputRef = useRef(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', {
        params: { search, status: statusFilter, source: sourceFilter, service: serviceFilter },
      });
      setLeads(data);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, serviceFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchLeads, 250);
    return () => clearTimeout(timer);
  }, [fetchLeads]);

  const handleSaveLead = async (payload) => {
    if (editingLead) {
      await api.put(`/leads/${editingLead._id}`, payload);
    } else {
      await api.post('/leads', payload);
    }
    await fetchLeads();
  };

  const handleStatusChange = async (leadId, newStatus) => {
    const target = leads.find((l) => l._id === leadId);
    if (target && target.status === newStatus) return;

    const { data } = await api.put(`/leads/${leadId}`, { status: newStatus });
    setLeads((prev) => prev.map((l) => (l._id === leadId ? data : l)));
  };

  const handleDelete = async (leadId) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    await api.delete(`/leads/${leadId}`);
    setLeads((prev) => prev.filter((l) => l._id !== leadId));
  };

  const handleAddNote = async (leadId, text) => {
    const { data } = await api.post(`/leads/${leadId}/notes`, { text });
    setLeads((prev) => prev.map((l) => (l._id === leadId ? data : l)));
    setActiveNotesLead(data);
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImporting(true);
    setImportBanner('');
    try {
      const text = await file.text();
      const parsed = parseLeadsCsv(text);
      if (parsed.length === 0) {
        setImportBanner('No valid rows found in CSV (requires header + Name, Email, Phone).');
        return;
      }
      const { data } = await api.post('/leads/import', { leads: parsed });
      setImportBanner(
        `Imported ${data.imported} lead(s)${data.skipped ? ` (${data.skipped} skipped)` : ''}.`
      );
      await fetchLeads();
    } catch (err) {
      setImportBanner(err.response?.data?.message || 'CSV import failed.');
    } finally {
      setImporting(false);
    }
  };

  const visibleLeads = dueOnly
    ? leads.filter((l) => getFollowUpStatus(l.nextFollowUpDate, l.status) !== null)
    : leads;

  const dueCount = leads.filter(
    (l) => getFollowUpStatus(l.nextFollowUpDate, l.status) !== null
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500">Track prospects, pipeline stages, and follow-ups</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Kanban
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleImportCsv}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium disabled:opacity-50 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {importing ? 'Importing...' : 'Import CSV'}
          </button>

          <button
            onClick={() => exportLeadsToCsv(visibleLeads)}
            disabled={visibleLeads.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>

          <button
            onClick={() => {
              setEditingLead(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </button>
        </div>
      </div>

      {importBanner && (
        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-sm text-indigo-800 flex items-center justify-between">
          <span>{importBanner}</span>
          <button
            onClick={() => setImportBanner('')}
            className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone, or company..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>Status: {s}</option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {SOURCES.map((s) => (
            <option key={s} value={s}>Source: {s}</option>
          ))}
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {SERVICES.map((s) => (
            <option key={s} value={s}>Service: {s}</option>
          ))}
        </select>
        <button
          onClick={() => setDueOnly((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
            dueOnly
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bell className="w-4 h-4" />
          Due ({dueCount})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-400">
          Loading leads...
        </div>
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          leads={visibleLeads}
          onStatusChange={handleStatusChange}
          onEdit={(lead) => {
            setEditingLead(lead);
            setModalOpen(true);
          }}
          onOpenNotes={setActiveNotesLead}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-slate-200">
            {visibleLeads.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-400">
                No leads match your filters.
              </div>
            ) : (
              visibleLeads.map((lead) => {
                const reminder = getFollowUpStatus(lead.nextFollowUpDate, lead.status);
                return (
                  <div key={lead._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{lead.name}</p>
                        <p className="text-xs text-slate-500 truncate">{lead.company || '—'}</p>
                      </div>
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer focus:outline-none shrink-0 ${
                          STATUS_BADGE[lead.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {STATUSES.filter((s) => s !== 'All').map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-900">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="truncate">{lead.email}</p>
                      <p>{lead.phone}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium">
                        {formatLeadService(lead)}
                      </span>
                      <span className="text-slate-500">{lead.source}</span>
                      {lead.nextFollowUpDate && (
                        <span className="text-slate-500">
                          • {new Date(lead.nextFollowUpDate).toLocaleDateString()}
                        </span>
                      )}
                      {reminder && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${reminder.cls}`}
                        >
                          {reminder.label}
                        </span>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        onClick={() => setActiveNotesLead(lead)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Notes ({lead.notes?.length || 0})
                      </button>
                      <button
                        onClick={() => {
                          setEditingLead(lead);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(lead._id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                  <th className="px-5 py-3.5">Lead</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Follow-up</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {visibleLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                      No leads match your filters.
                    </td>
                  </tr>
                ) : (
                  visibleLeads.map((lead) => {
                    const reminder = getFollowUpStatus(lead.nextFollowUpDate, lead.status);
                    return (
                      <tr key={lead._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900">{lead.name}</p>
                          <p className="text-xs text-slate-500">{lead.company || '—'}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-slate-700">{lead.email}</p>
                          <p className="text-xs text-slate-500">{lead.phone}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                            {formatLeadService(lead)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{lead.source}</td>
                        <td className="px-5 py-3.5">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer focus:outline-none ${
                              STATUS_BADGE[lead.status] || 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {STATUSES.filter((s) => s !== 'All').map((s) => (
                              <option key={s} value={s} className="bg-white text-slate-900">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-600">
                              {lead.nextFollowUpDate
                                ? new Date(lead.nextFollowUpDate).toLocaleDateString()
                                : '—'}
                            </span>
                            {reminder && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${reminder.cls}`}
                              >
                                {reminder.label}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setActiveNotesLead(lead)}
                              title="Notes"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              {lead.notes?.length || 0}
                            </button>
                            <button
                              onClick={() => {
                                setEditingLead(lead);
                                setModalOpen(true);
                              }}
                              title="Edit"
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(lead._id)}
                              title="Delete"
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <LeadModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveLead}
        initialLead={editingLead}
      />

      <LeadNotesDrawer
        lead={activeNotesLead}
        onClose={() => setActiveNotesLead(null)}
        onAddNote={handleAddNote}
      />
    </div>
  );
}
