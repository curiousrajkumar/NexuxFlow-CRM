import { useState } from 'react';
import { Check, Crown, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PLANS = [
  {
    name: 'Free',
    tagline: 'For solo founders getting started',
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      'Up to 25 active leads',
      'Basic Table & Status tracking',
      'Follow-up notes & due dates',
      'Email & phone contact log',
    ],
  },
  {
    name: 'Standard',
    tagline: 'For growing sales & marketing teams',
    monthlyPrice: 799,
    annualPrice: 639,
    popular: true,
    features: [
      'Unlimited leads & service categories',
      'Interactive Kanban drag-and-drop',
      'One-click CSV export for Excel',
      'Due & Overdue follow-up filters',
    ],
  },
  {
    name: 'Pro',
    tagline: 'Full Zoho-style CRM power suite',
    monthlyPrice: 1499,
    annualPrice: 1199,
    features: [
      'Everything in Standard',
      'Visual Bar & Donut analytics charts',
      'Custom service category tracking',
      'Priority onboarding & support',
    ],
  },
];

export default function Pricing() {
  const { user, updatePlan } = useAuth();
  const [annual, setAnnual] = useState(user?.billingCycle === 'annual');
  const [updatingPlan, setUpdatingPlan] = useState('');
  const [banner, setBanner] = useState('');

  const currentPlan = user?.plan || 'Free';
  const cycle = annual ? 'annual' : 'monthly';

  const handleSelectPlan = async (planName) => {
    setUpdatingPlan(planName);
    setBanner('');
    try {
      await updatePlan(planName, cycle);
      setBanner(`Switched to ${planName} (${cycle}) plan successfully!`);
    } finally {
      setUpdatingPlan('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Plans &amp; Billing</h1>
          <p className="text-sm text-slate-500">
            Active workspace plan:{' '}
            <span className="font-semibold text-indigo-600">
              {currentPlan} ({user?.billingCycle || 'monthly'})
            </span>
            {user?.planEndDate && currentPlan !== 'Free' && (
              <span className="ml-2 text-xs text-slate-500">
                • Valid until {new Date(user.planEndDate).toLocaleDateString()}
              </span>
            )}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1">
          <button
            onClick={() => setAnnual(false)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              !annual ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1.5 ${
              annual ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Annual
            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          {banner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const price = annual ? plan.annualPrice : plan.monthlyPrice;
          const isActive = currentPlan === plan.name;

          return (
            <div
              key={plan.name}
              className={`bg-white rounded-2xl border p-6 flex flex-col justify-between ${
                plan.popular
                  ? 'border-indigo-500 ring-2 ring-indigo-100 shadow-sm'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                  {plan.popular && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      <Crown className="w-3.5 h-3.5" />
                      Popular
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">₹{price}</span>
                  <span className="text-xs text-slate-500">/ user / month</span>
                </div>
                {annual && price > 0 && (
                  <p className="mt-1 text-xs text-emerald-600 font-medium">
                    Billed annually (₹{price * 12}/year)
                  </p>
                )}

                <ul className="mt-6 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(plan.name)}
                disabled={isActive || updatingPlan === plan.name}
                className={`mt-6 w-full py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-500 cursor-default'
                    : plan.popular
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {isActive
                  ? 'Current Plan'
                  : updatingPlan === plan.name
                  ? 'Updating...'
                  : `Switch to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
