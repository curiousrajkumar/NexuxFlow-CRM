import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  LayoutGrid,
  BarChart3,
  Bell,
  Layers,
  Download,
  ShieldCheck,
  ArrowRight,
  Check,
  ChevronDown,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: LayoutGrid,
    title: 'Kanban Pipeline Board',
    desc: 'Drag and drop leads smoothly across New, Contacted, Qualified, Converted, and Lost stages.',
    tone: 'bg-indigo-50 text-indigo-600',
  },
  {
    icon: BarChart3,
    title: 'Visual Analytics',
    desc: 'Track conversion rates, pipeline distribution, and lead sources with interactive Bar and Donut charts.',
    tone: 'bg-purple-50 text-purple-600',
  },
  {
    icon: Bell,
    title: 'Follow-up Reminders',
    desc: 'Never miss a client call with Due Today & Overdue badges, follow-up dates, and history notes.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Layers,
    title: 'IT Service Categories',
    desc: 'Tag leads by Web Dev, E-Commerce, SEO, Digital Marketing, or type custom services under Others.',
    tone: 'bg-cyan-50 text-cyan-600',
  },
  {
    icon: Download,
    title: 'One-Click CSV Export',
    desc: 'Export filtered leads and follow-up schedules to Excel or Google Sheets anytime.',
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Auth & Super Admin',
    desc: 'Email verification, password recovery, strong password rules, and a Super Admin control panel.',
    tone: 'bg-rose-50 text-rose-600',
  },
];

const STEPS = [
  { step: '01', title: 'Create & Verify Account', desc: 'Sign up with strong security and instant email verification.' },
  { step: '02', title: 'Capture & Categorize Leads', desc: 'Add prospects with service categories, source, and follow-up dates.' },
  { step: '03', title: 'Manage on Kanban', desc: 'Drag cards across stages and log client call notes in real time.' },
  { step: '04', title: 'Track Growth', desc: 'Monitor conversion rates and upcoming follow-ups on your dashboard.' },
];

const FAQS = [
  {
    q: 'Is NexuxFlow CRM free to start?',
    a: 'Yes! Our Free plan lets you manage up to 25 active leads with status tracking and follow-up notes at ₹0/month.',
  },
  {
    q: 'Can I switch between Table and Kanban views?',
    a: 'Yes, on the Leads page you can toggle between Table view and drag-and-drop Kanban view with one click.',
  },
  {
    q: 'How does Email Verification & Password Reset work?',
    a: 'New accounts verify their email via a secure link before signing in, and forgotten passwords can be reset via a 15-minute email link.',
  },
  {
    q: 'Does it support Super Admin multi-client management?',
    a: 'Yes! Super Admin accounts get a dedicated panel to monitor all registered clients, lead counts, roles, and subscription expiry dates.',
  },
];

const PLANS = [
  {
    name: 'Free',
    price: 0,
    desc: 'For solo founders getting started',
    features: ['Up to 25 active leads', 'Table & status tracking', 'Follow-up notes & due dates'],
  },
  {
    name: 'Standard',
    price: 799,
    popular: true,
    desc: 'For growing sales & IT teams',
    features: ['Unlimited leads & services', 'Drag-and-drop Kanban board', 'One-click CSV export'],
  },
  {
    name: 'Pro',
    price: 1499,
    desc: 'Full Zoho-style CRM suite',
    features: ['Everything in Standard', 'Bar & Donut analytics charts', 'Custom service & priority support'],
  },
];

export default function Landing() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight truncate">NexuxFlow CRM</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium transition-colors"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-14 sm:py-24 lg:py-28">
        {/* Animated Background Orbs & Subtle Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-80 h-80 rounded-full bg-indigo-300/35 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-96 h-96 rounded-full bg-purple-300/35 blur-3xl animate-float-reverse"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-cyan-200/25 blur-3xl animate-float-slow"
        />

        {/* Floating CRM-Themed Background Cards (desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-14 left-8 w-52 rounded-xl bg-white/80 backdrop-blur border border-indigo-100 shadow-sm p-3 opacity-75 animate-float-slow"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
            <span>New Lead</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="mt-1 text-xs font-bold text-slate-900">TechVista Solutions</p>
          <p className="text-[11px] text-indigo-600">E-Commerce • Website</p>
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-12 left-14 w-48 rounded-xl bg-white/80 backdrop-blur border border-emerald-100 shadow-sm p-3 opacity-75 animate-float-reverse"
        >
          <p className="text-[11px] font-medium text-slate-500">Conversion Rate</p>
          <p className="text-lg font-extrabold text-emerald-600">+34.8%</p>
          <div className="mt-1.5 flex items-end gap-1 h-5">
            <span className="w-2 h-2 bg-indigo-200 rounded-xs" />
            <span className="w-2 h-3 bg-indigo-300 rounded-xs" />
            <span className="w-2 h-4 bg-indigo-400 rounded-xs" />
            <span className="w-2 h-5 bg-emerald-500 rounded-xs" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute top-16 right-8 w-52 rounded-xl bg-white/80 backdrop-blur border border-purple-100 shadow-sm p-3 opacity-75 animate-float-reverse"
        >
          <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
            Converted Deal
          </span>
          <p className="mt-1 text-xs font-bold text-slate-900">Desai Jewels</p>
          <p className="text-[11px] text-slate-500">SEO &amp; Growth Retainer</p>
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute bottom-14 right-14 w-48 rounded-xl bg-white/80 backdrop-blur border border-amber-100 shadow-sm p-3 opacity-75 animate-float-slow"
        >
          <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold">
            Due Today
          </span>
          <p className="mt-1 text-xs font-bold text-slate-900">Follow-up Call</p>
          <p className="text-[11px] text-slate-500">Mehta Logistics • CRM</p>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-100/80 text-indigo-700 text-xs font-semibold mb-6">
            <TrendingUp className="w-3.5 h-3.5" />
            Built for IT Agencies &amp; Growing Sales Teams
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Your complete workspace for{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              smarter lead management
            </span>
          </h1>

          <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-600">
            Capture client leads, track IT service requests, drag deals across a Kanban board, and
            monitor conversion analytics—all from one fast, secure CRM.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              {user ? 'Open Dashboard' : 'Start for Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors"
            >
              Try Demo Login
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">Everything you need to close deals</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Designed to replace messy spreadsheets with a clean, visual sales workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl border border-slate-200 bg-white hover:-translate-y-1 hover:shadow-md transition-all duration-300"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${feat.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">How It Works</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Get your team up and running in under 2 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((item) => (
              <div key={item.step} className="bg-white rounded-2xl border border-slate-200 p-6">
                <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold mb-3">
                  Step {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">Simple, Transparent Pricing</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Start free and upgrade as your client pipeline grows.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-7 flex flex-col justify-between ${
                  plan.popular
                    ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-sm'
                    : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    {plan.popular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{plan.desc}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">₹{plan.price}</span>
                    <span className="text-xs text-slate-500">/ user / month</span>
                  </div>
                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/register"
                  className={`mt-7 block text-center py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold">Ready to Transform Your Sales Workflow?</h2>
          <p className="mt-3 text-indigo-100 text-sm sm:text-base">
            No credit card required • Free plan available • Setup in 2 minutes
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition-colors"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 bg-white border-t border-slate-200 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} NexuxFlow CRM. All rights reserved.
      </footer>
    </div>
  );
}
