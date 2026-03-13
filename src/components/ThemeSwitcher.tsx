import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeSwitcher: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggleTheme();
      }}
      className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors duration-300 focus:outline-none ${
        theme === 'dark' ? 'bg-slate-700' : 'bg-blue-100'
      }`}
      aria-label="Toggle theme"
    >
      <span className="sr-only">Toggle theme</span>
      
      {/* Sun Icon (Background) */}
      <span className={`absolute left-2 transition-opacity duration-300 ${theme === 'light' ? 'opacity-100' : 'opacity-0'}`}>
        <Sun className="w-4 h-4 text-amber-500" />
      </span>

      {/* Moon Icon (Background) */}
      <span className={`absolute right-2 transition-opacity duration-300 ${theme === 'dark' ? 'opacity-100' : 'opacity-0'}`}>
        <Moon className="w-4 h-4 text-blue-200" />
      </span>

      {/* Sliding Thumb */}
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md z-10 flex items-center justify-center transition-transform duration-300 ease-in-out ${
          theme === 'dark' ? 'translate-x-9' : 'translate-x-1'
        }`}
      >
        {theme === 'light' ? (
           <Sun className="w-3.5 h-3.5 text-amber-500" />
        ) : (
           <Moon className="w-3.5 h-3.5 text-slate-700" />
        )}
      </span>
    </button>
  );
};
