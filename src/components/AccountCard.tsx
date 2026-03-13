import React from 'react';
import { motion } from 'motion/react';
import { User } from 'lucide-react';

interface AccountCardProps {
  name: string;
  email: string;
  role: string;
  ideasRemaining: number | 'Unlimited';
}

export const AccountCard: React.FC<AccountCardProps> = ({ name, email, role, ideasRemaining }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700"
    >
      <div className="flex items-center gap-6 mb-8">
        <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
          <User className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{name}</h2>
          <p className="text-slate-500 dark:text-slate-400">{email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Current Plan</p>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-900 dark:text-white">{role}</span>
            {role === 'Pro' && (
              <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                Active
              </span>
            )}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Daily Ideas Remaining</p>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{ideasRemaining}</p>
        </div>
      </div>
    </motion.div>
  );
};
