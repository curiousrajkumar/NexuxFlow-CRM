import { useEffect, useState } from 'react';
import { ShieldCheck, Users, Crown, Database } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLES = ['superadmin', 'admin', 'agent', 'client'];
const PLANS = ['Free', 'Standard', 'Pro'];

const getSubscriptionBadge = (u) => {
  if (u.role === 'superadmin') {
    return { label: 'Platform Owner', cls: 'bg-purple-50 text-purple-700' };
  }
  if (!u.plan || u.plan === 'Free') {
    return { label: 'Free Tier', cls: 'bg-slate-100 text-slate-600' };
  }
  if (!u.planEndDate) {
    return { label: 'Active', cls: 'bg-emerald-50 text-emerald-700' };
  }
  const daysLeft = Math.ceil((new Date(u.planEndDate) - Date.now()) / 86400000);
  if (daysLeft < 0) return { label: 'Expired', cls: 'bg-red-50 text-red-700' };
  if (daysLeft <= 7) return { label: `${daysLeft}d left`, cls: 'bg-amber-50 text-amber-700' };
  return { label: 'Active', cls: 'bg-emerald-50 text-emerald-700' };
};

export default function SuperAdmin() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'superadmin') return;
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin overview'))
      .finally(() => setLoading(false));
  }, [user?.role]);

  if (user?.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleUserUpdate = async (userId, updates) => {
    const { data: updatedUser } = await api.put(`/admin/users/${userId}`, updates);
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u._id === userId ? { ...u, ...updatedUser } : u)),
    }));
  };

  if (loading) {
    return <div className="text-sm text-slate-500">Loading Super Admin panel...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const summaryCards = [
    {
      label: 'Total Registered Accounts',
      value: data.stats.totalUsers,
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Paid Subscriptions',
      value: data.stats.paidUsers,
      icon: Crown,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Total Platform Leads',
      value: data.stats.totalLeads,
      icon: Database,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Super Admin Panel</h1>
          <p className="text-sm text-slate-500">
            Manage all CRM clients, roles, and active subscriptions
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">All Clients &amp; Users</h2>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-200">
          {data.users.map((u) => {
            const sub = getSubscriptionBadge(u);
            return (
              <div key={u._id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${sub.cls}`}>
                    {sub.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Role</span>
                    <select
                      value={u.role}
                      disabled={u._id === user._id}
                      onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white disabled:bg-purple-50 disabled:text-purple-700 cursor-pointer"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">Plan</span>
                    {u.role === 'superadmin' ? (
                      <span className="inline-block py-1.5 text-xs font-medium text-purple-700">Owner (No Plan)</span>
                    ) : (
                      <select
                        value={u.plan || 'Free'}
                        onChange={(e) => handleUserUpdate(u._id, { plan: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white cursor-pointer"
                      >
                        {PLANS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>Leads: <strong className="text-slate-700">{u.leadCount}</strong></span>
                  <span className="capitalize">Billing: {u.role === 'superadmin' ? '—' : u.billingCycle || 'monthly'}</span>
                  {u.planEndDate && (
                    <span>Expires: {new Date(u.planEndDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Leads</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Plan</th>
                <th className="px-5 py-3.5">Billing</th>
                <th className="px-5 py-3.5">Started</th>
                <th className="px-5 py-3.5">Expires</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {data.users.map((u) => {
                const sub = getSubscriptionBadge(u);
                return (
                <tr key={u._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-700">{u.leadCount}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={u.role}
                      disabled={u._id === user._id}
                      onChange={(e) => handleUserUpdate(u._id, { role: e.target.value })}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium bg-white disabled:bg-purple-50 disabled:text-purple-700 cursor-pointer"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    {u.role === 'superadmin' ? (
                      <span className="text-xs font-medium text-purple-700">Owner (No Plan)</span>
                    ) : (
                      <select
                        value={u.plan || 'Free'}
                        onChange={(e) => handleUserUpdate(u._id, { plan: e.target.value })}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium bg-white cursor-pointer"
                      >
                        {PLANS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 capitalize">
                    {u.role === 'superadmin' ? '—' : u.billingCycle || 'monthly'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {u.planStartDate ? new Date(u.planStartDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {u.planEndDate ? new Date(u.planEndDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${sub.cls}`}>
                      {sub.label}
                    </span>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
