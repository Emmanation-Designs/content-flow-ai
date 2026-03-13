import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Key, MessageCircle, CheckCircle, AlertCircle, ShieldAlert } from 'lucide-react';

export default function Account() {
  const { user, token } = useAuth();
  const [activationKey, setActivationKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [usage, setUsage] = useState<{ remaining: number | 'Unlimited', role: string }>({ remaining: 0, role: 'Free' });
  const [adminKey, setAdminKey] = useState<{ key: string, expiresAt: string } | null>(null);

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const res = await fetch('/api/ideas/usage', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUsage(data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsage();
  }, [token]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationKey.trim()) return;
    
    setLoading(true);
    setMessage(null);
    
    try {
      const res = await fetch('/api/account/activate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ key: activationKey }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        setActivationKey('');
        // Reload page to update user context
        setTimeout(() => window.location.reload(), 2000);
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to activate key. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAdminKey = async () => {
    try {
      const res = await fetch('/api/account/generate-key', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminKey(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Account Details</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Manage your subscription and view your usage limits.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Name</p>
              <p className="font-medium text-slate-900 dark:text-white">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Email</p>
              <p className="font-medium text-slate-900 dark:text-white">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Current Plan</p>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  user?.role === 'Pro' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                  user?.role === 'Admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' :
                  'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                }`}>
                  {user?.role} Plan
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Daily Ideas Remaining</p>
              <p className="font-medium text-slate-900 dark:text-white">{usage.remaining}</p>
            </div>
          </div>
        </div>

        {/* Upgrade Card */}
        {user?.role === 'Free' && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl p-6 shadow-sm border border-blue-100 dark:border-slate-700 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Upgrade to Pro</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Get unlimited daily ideas and unlock premium features. Contact us on WhatsApp to subscribe.
              </p>
            </div>
            
            <a 
              href="https://wa.me/447526596522?text=I%20want%20to%20subscribe%20for%20Pro%20in%20Content%20Flow%20AI"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 w-full"
            >
              <MessageCircle className="w-5 h-5" />
              Subscribe via WhatsApp
            </a>
          </div>
        )}

        {/* Activation Key Card */}
        {user?.role === 'Free' && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 md:col-span-2">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Key className="w-5 h-5 text-blue-500" />
              Have an Activation Key?
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              Enter your 30-day activation key below to instantly upgrade your account to Pro.
            </p>
            
            <form onSubmit={handleActivate} className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="e.g., PRO-A1B2C3D4"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all uppercase"
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value.toUpperCase())}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !activationKey.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap"
              >
                {loading ? 'Activating...' : 'Activate Pro'}
              </button>
            </form>

            {message && (
              <div className={`mt-4 p-4 rounded-xl flex items-start gap-3 ${
                message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {message.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                <p className="text-sm font-medium">{message.text}</p>
              </div>
            )}
          </div>
        )}

        {/* Admin Panel */}
        {user?.role === 'Admin' && (
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-6 shadow-sm border border-purple-200 dark:border-purple-800 md:col-span-2">
            <h2 className="text-xl font-semibold text-purple-900 dark:text-purple-100 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" />
              Admin Controls
            </h2>
            <p className="text-purple-700 dark:text-purple-300 mb-4">
              Generate 30-day activation keys for users.
            </p>
            
            <button
              onClick={handleGenerateAdminKey}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-6 py-3 rounded-xl transition-colors"
            >
              Generate New Key
            </button>

            {adminKey && (
              <div className="mt-6 bg-white dark:bg-slate-800 p-4 rounded-xl border border-purple-200 dark:border-purple-800">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">New Activation Key:</p>
                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-3 rounded-lg font-mono text-lg text-slate-900 dark:text-white">
                  {adminKey.key}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Expires on: {new Date(adminKey.expiresAt).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
