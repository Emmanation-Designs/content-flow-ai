import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Copy, Check } from 'lucide-react';

interface IdeasListProps {
  ideas: string[];
}

export const IdeasList: React.FC<IdeasListProps> = ({ ideas }) => {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!ideas.length) return null;

  return (
    <div className="flex flex-col gap-4 mt-8 w-full max-w-3xl mx-auto">
      <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-blue-500" />
        Generated Ideas
      </h3>
      <div className="grid gap-4">
        {ideas.map((idea, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow group relative"
          >
            <p className="text-slate-700 dark:text-slate-300 pr-8 leading-relaxed">
              {idea}
            </p>
            <button
              onClick={() => handleCopy(idea, index)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-slate-50 dark:bg-slate-700 text-slate-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
              aria-label="Copy idea"
            >
              {copiedIndex === index ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
