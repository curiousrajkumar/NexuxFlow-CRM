import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/AuthLayout';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying your email...');
  const requestedRef = useRef(false);

  useEffect(() => {
    if (requestedRef.current) return;
    requestedRef.current = true;

    api
      .get(`/auth/verify-email/${token}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed or link expired.');
      });
  }, [token]);

  return (
    <AuthLayout>
      <div className="text-center">
        {status === 'loading' && (
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto mb-4" />
        )}
        {status === 'success' && (
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
        )}
        {status === 'error' && (
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        )}

        <h1 className="text-xl font-bold text-slate-900 mb-2">
          {status === 'loading'
            ? 'Verifying Email'
            : status === 'success'
            ? 'Email Verified!'
            : 'Verification Failed'}
        </h1>
        <p className="text-sm text-slate-600 mb-6">{message}</p>

        <Link
          to="/login"
          className="inline-block w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors"
        >
          Go to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
