import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { useNotification } from '../components/Notification';
import { InputField } from '../components/InputField';
import { IdeasList } from '../components/IdeasList';
import { AdBanner } from '../components/AdBanner';
import { PlanUpgradeButton } from '../components/PlanUpgradeButton';

export const IdeasPage: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { profile, refreshProfile } = useAuth();
  const { showNotification } = useNotification();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    if (topic.length > 500) {
      showNotification('Topic must be less than 500 characters', 'error');
      return;
    }

    if (profile?.role === 'Free' && profile.ideas_remaining === 0) {
      showNotification('Daily limit reached. Upgrade to Pro for unlimited ideas.', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/ideas/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ topic })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate ideas');
      }
      
      if (data?.ideas) {
        setIdeas(data.ideas);
        showNotification('Ideas generated successfully!', 'success');
        await refreshProfile(); // Update remaining ideas count
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      showNotification(err.message || 'Failed to generate ideas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const isLimitReached = profile?.role === 'Free' && profile.ideas_remaining === 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <AdBanner />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
          Generate Content Ideas
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Enter a topic and let AI generate engaging social media content ideas for your next post.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-700 mb-12"
      >
        <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <InputField
              label="What's your topic?"
              placeholder="e.g., Sustainable fashion trends 2026"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={500}
              disabled={loading || isLimitReached}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !topic.trim() || isLimitReached}
            className="w-full md:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white font-medium shadow-sm shadow-blue-500/20 transition-all flex items-center justify-center gap-2 h-[42px]"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </form>

        {profile?.role === 'Free' && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">
              {profile.ideas_remaining} ideas remaining today
            </span>
            <div className="w-48 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  (profile.ideas_remaining as number) > 3 ? 'bg-blue-500' : 'bg-red-500'
                }`}
                style={{ width: `${((profile.ideas_remaining as number) / 5) * 100}%` }}
              />
            </div>
          </div>
        )}
      </motion.div>

      {isLimitReached && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-12 p-8 rounded-3xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 text-center"
        >
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            You've reached your daily limit!
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Upgrade to Pro to get unlimited idea generation and premium features.
          </p>
          <PlanUpgradeButton 
            onSuccess={() => showNotification('Successfully upgraded to Pro!', 'success')}
            onError={(msg) => showNotification(msg, 'error')}
          />
        </motion.div>
      )}

      <IdeasList ideas={ideas} />
      
      {ideas.length > 0 && <AdBanner />}
    </div>
  );
};
