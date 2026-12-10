import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, Briefcase, CreditCard, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between">
        <div>
          <Link
            to="/"
            className="px-5 py-5 border-b border-slate-200 flex items-center gap-2.5 hover:bg-slate-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">NexuxFlow CRM</h1>
              <p className="text-xs text-slate-500">Lead Pipeline</p>
            </div>
          </Link>

          <nav className="p-3 space-y-1">
            <NavLink to="/dashboard" className={navClass}>
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </NavLink>
            <NavLink to="/leads" className={navClass}>
              <Users className="w-4 h-4" />
              Leads
            </NavLink>
            {user?.role === 'superadmin' ? (
              <NavLink to="/admin" className={navClass}>
                <ShieldCheck className="w-4 h-4" />
                Super Admin
              </NavLink>
            ) : (
              <NavLink to="/billing" className={navClass}>
                <CreditCard className="w-4 h-4" />
                Plans &amp; Billing
              </NavLink>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                  user?.role === 'superadmin'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {user?.role === 'superadmin' ? 'SUPER ADMIN' : user?.plan || 'Free'}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
