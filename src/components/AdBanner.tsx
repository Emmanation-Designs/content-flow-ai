import React from 'react';

export const AdBanner: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto my-8 p-4 bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex items-center justify-center min-h-[90px]">
      <span className="text-slate-400 dark:text-slate-500 text-sm font-medium uppercase tracking-widest">
        Advertisement
      </span>
    </div>
  );
};
