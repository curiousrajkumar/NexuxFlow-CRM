import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Briefcase, Check, CheckCircle2, Circle } from 'lucide-react';
import api from '../api/axios';
import PasswordInput from '../components/PasswordInput';
import AuthLayout from '../components/AuthLayout';
import { PASSWORD_RULES } from '../constants/passwordRules';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allRulesPassed = PASSWORD_RULES.every((rule) => rule.test(password));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allRulesPassed) {
      setError('Please meet all password requirements below.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset link is invalid or expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-slate-900 mb-2">Password Updated!</h1>
            <p className="text-sm text-slate-600 mb-6">
              Your password has been reset. You can now sign in with your new password.
            </p>
            <Link
              to="/login"
              className="inline-block w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Set New Password</h1>
                <p className="text-sm text-slate-500">Choose a strong password for your account</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  New Password
                </label>
                <PasswordInput
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new strong password"
                />

                <ul className="mt-2.5 space-y-1">
                  {PASSWORD_RULES.map((rule) => {
                    const ok = rule.test(password);
                    return (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-xs ${
                          ok ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {ok ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{rule.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="submit"
                disabled={submitting || !allRulesPassed}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          </>
        )}
    </AuthLayout>
  );
}
