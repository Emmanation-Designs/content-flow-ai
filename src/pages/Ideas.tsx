import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Loader2, MessageCircle, Key } from 'lucide-react';

export default function Ideas() {
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState<{ remaining: number | 'Unlimited', role: string }>({ remaining: 0, role: 'Free' });
  const [error, setError] = useState('');
  const { token } = useAuth();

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

  useEffect(() => {
    fetchUsage();
  }, [token]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/ideas/generate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ topic }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setIdeas(data.ideas);
        fetchUsage(); // Update usage count
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to generate ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isLimitReached = usage.role === 'Free' && usage.remaining === 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Content Ideas Generator</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Enter a topic and let AI generate creative content ideas for your next post, video, or article.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              What do you want to create content about?
            </label>
            <input
              type="text"
              placeholder="e.g., Productivity hacks for remote workers"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={loading || isLimitReached}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm">
              {usage.role === 'Pro' || usage.role === 'Admin' ? (
                <span className="text-blue-600 dark:text-blue-400 font-medium">✨ Pro Plan: Unlimited Ideas</span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Daily ideas remaining: <strong className={usage.remaining === 0 ? 'text-red-500' : 'text-slate-900 dark:text-white'}>{usage.remaining}</strong>/5
                </span>
              )}
            </div>
            
            <button
              type="submit"
              disabled={loading || isLimitReached || !topic.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium px-6 py-2.5 rounded-xl transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Generate Ideas
            </button>
          </div>
        </form>

        {error && !isLimitReached && (
          <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>
        )}
      </div>

      {isLimitReached && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl p-8 border border-blue-100 dark:border-slate-700 text-center">
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">You've reached your daily limit!</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
            Upgrade to Pro to get unlimited AI-generated content ideas and take your content strategy to the next level.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <a 
              href="https://wa.me/447526596522?text=I%20want%20to%20subscribe%20for%20Pro%20in%20Content%20Flow%20AI"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 rounded-xl transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <MessageCircle className="w-5 h-5" />
              Upgrade via WhatsApp
            </a>
          </div>

          <div className="max-w-md mx-auto bg-white dark:bg-slate-700 p-4 rounded-xl border border-slate-200 dark:border-slate-600">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center justify-center gap-2">
              <Key className="w-4 h-4" /> Have an Activation Key?
            </p>
            <form 
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const keyInput = form.elements.namedItem('key') as HTMLInputElement;
                const key = keyInput.value;
                if (!key.trim()) return;
                
                try {
                  const res = await fetch('/api/account/activate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ key }),
                  });
                  if (res.ok) {
                    window.location.reload();
                  } else {
                    const data = await res.json();
                    alert(data.error || 'Failed to activate key');
                  }
                } catch (err) {
                  alert('Failed to activate key');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                name="key"
                placeholder="PRO-XXXXX"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none uppercase text-sm"
                required
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm whitespace-nowrap"
              >
                Activate
              </button>
            </form>
          </div>
        </div>
      )}

      {ideas.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Your Generated Ideas</h2>
          <div className="grid gap-4">
            {ideas.map((idea, index) => (
              <div key={index} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{idea}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
