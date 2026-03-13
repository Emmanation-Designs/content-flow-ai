import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Key, MessageCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';

interface PlanUpgradeButtonProps {
  onSuccess?: () => void;
  onError?: (msg: string) => void;
}

export const PlanUpgradeButton: React.FC<PlanUpgradeButtonProps> = ({ onSuccess, onError }) => {
  const [showInput, setShowInput] = useState(false);
  const [activationKey, setActivationKey] = useState('');
  const [activating, setActivating] = useState(false);
  const { refreshProfile } = useAuth();

  const handleWhatsApp = () => {
    const message = encodeURIComponent("I want to subscribe for Pro in Content Flow AI");
    window.open(`https://wa.me/447526596522?text=${message}`, '_blank');
  };

  const handleActivate = async () => {
    if (!activationKey.trim()) return;
    setActivating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/account/activate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ key: activationKey })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid activation key');
      }
      
      if (data?.success) {
        await refreshProfile();
        onSuccess?.();
        setShowInput(false);
        setActivationKey('');
      } else {
        onError?.(data?.error || 'Invalid activation key');
      }
    } catch (err: any) {
      console.error('Activation error:', err);
      onError?.(err.message || 'Failed to activate key');
    } finally {
      setActivating(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {!showInput ? (
          <motion.div
            key="buttons"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col gap-3"
          >
            <button
              onClick={() => setShowInput(true)}
              className="w-full py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Key className="w-5 h-5" />
              Enter Activation Key
            </button>
            <button
              onClick={handleWhatsApp}
              className="w-full py-3 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Get Pro via WhatsApp
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="input"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex flex-col gap-3 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">Activate Pro</h4>
              <button 
                onClick={() => setShowInput(false)}
                className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                Cancel
              </button>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter your activation key"
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value)}
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              <button
                onClick={handleActivate}
                disabled={activating || !activationKey.trim()}
                className="absolute right-2 top-2 bottom-2 aspect-square rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
              >
                {activating ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2">
              Keys are securely validated via our API.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
