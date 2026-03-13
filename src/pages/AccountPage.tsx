import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogOut, Trash2, Settings, Bell, User, Moon } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { AccountCard } from '../components/AccountCard';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { PlanUpgradeButton } from '../components/PlanUpgradeButton';
import { useNotification } from '../components/Notification';
import { InputField } from '../components/InputField';

export const AccountPage: React.FC = () => {
  const { profile, signOut, refreshProfile } = useAuth();
  const { showNotification } = useNotification();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [name, setName] = useState(profile?.name || '');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  if (!profile) return null;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/account/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update profile');
      }

      await refreshProfile();
      showNotification('Profile updated successfully', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to update profile', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }
    
    setIsDeleting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete account');
      }

      await signOut();
      showNotification('Account deleted successfully', 'success');
    } catch (err: any) {
      showNotification(err.message || 'Failed to delete account', 'error');
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Account Settings</h1>
        <p className="text-slate-600 dark:text-slate-400">Manage your profile, plan, and preferences.</p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <AccountCard
            name={profile.name}
            email={profile.email}
            role={profile.role}
            ideasRemaining={profile.ideas_remaining}
          />

          {profile.role === 'Free' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700"
            >
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Upgrade to Pro</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Get unlimited idea generation and premium features. Enter your activation key or purchase one via WhatsApp.
              </p>
              <PlanUpgradeButton 
                onSuccess={() => showNotification('Successfully upgraded to Pro!', 'success')}
                onError={(msg) => showNotification(msg, 'error')}
              />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-700"
          >
            <div className="flex items-center gap-3 mb-6">
              <Settings className="w-6 h-6 text-slate-400" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Preferences</h3>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <InputField
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
              
              <div className="flex items-center justify-between py-4 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Email Notifications</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Receive updates and tips</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <Moon className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Toggle app theme</p>
                  </div>
                </div>
                <ThemeSwitcher />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdating || name === profile.name}
                  className="px-6 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-50 transition-colors"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700"
          >
            <button
              onClick={signOut}
              className="w-full py-3 px-4 rounded-xl text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-red-50 dark:bg-red-900/10 rounded-3xl p-6 border border-red-100 dark:border-red-900/30"
          >
            <h4 className="font-semibold text-red-800 dark:text-red-400 mb-2">Danger Zone</h4>
            <p className="text-sm text-red-600/80 dark:text-red-400/80 mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button
              onClick={handleDeleteAccount}
              disabled={isDeleting}
              className="w-full py-3 px-4 rounded-xl bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              {isDeleting ? 'Deleting...' : showDeleteConfirm ? 'Click again to confirm' : 'Delete Account'}
            </button>
            {showDeleteConfirm && (
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full mt-2 py-2 px-4 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm"
              >
                Cancel
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
