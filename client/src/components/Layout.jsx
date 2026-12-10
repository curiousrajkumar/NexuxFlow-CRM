import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  LogOut,
  Briefcase,
  CreditCard,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const navLinks = (
    <nav className="p-3 space-y-1">
      <NavLink to="/dashboard" onClick={closeMobileMenu} className={navClass}>
        <LayoutDashboard className="w-4 h-4" />
        Dashboard
      </NavLink>
      <NavLink to="/leads" onClick={closeMobileMenu} className={navClass}>
        <Users className="w-4 h-4" />
        Leads
      </NavLink>
      {user?.role === 'superadmin' ? (
        <NavLink to="/admin" onClick={closeMobileMenu} className={navClass}>
          <ShieldCheck className="w-4 h-4" />
          Super Admin
        </NavLink>
      ) : (
        <NavLink to="/billing" onClick={closeMobileMenu} className={navClass}>
          <CreditCard className="w-4 h-4" />
          Plans &amp; Billing
        </NavLink>
      )}
    </nav>
  );

  const userFooter = (
    <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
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
        className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer shrink-0"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-slate-900 truncate">NexuxFlow CRM</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white shadow-md">
            {navLinks}
            {userFooter}
          </div>
        )}
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:sticky md:top-0 md:h-screen bg-white border-r border-slate-200 flex-col justify-between shrink-0">
        <div>
          <Link
            to="/"
            className="px-5 py-5 border-b border-slate-200 flex items-center gap-2.5 hover:bg-slate-50 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">NexuxFlow CRM</h1>
              <p className="text-xs text-slate-500">Lead Pipeline</p>
            </div>
          </Link>

          {navLinks}
        </div>

        {userFooter}
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
