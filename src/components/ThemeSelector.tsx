'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const themes = [
  { id: 'glass-dark',    name: 'Glass Dark',            accent: '#6366f1', ring: 'ring-indigo-500' },
  { id: 'liquid-glass',  name: 'Liquid Glass',           accent: '#06b6d4', ring: 'ring-cyan-400' },
  { id: 'red-charcoal',  name: 'Red Charcoal',           accent: '#ef4444', ring: 'ring-red-500' },
  { id: 'luxury-gold',   name: 'Luxury Black Gold',      accent: '#d4af37', ring: 'ring-yellow-500' },
  { id: 'minimal-white', name: 'Minimal White',          accent: '#e5e5e5', ring: 'ring-zinc-300' },
  { id: 'corporate',     name: 'Corporate Professional', accent: '#3b82f6', ring: 'ring-blue-500' },
  { id: 'neo-brutalism', name: 'Neo Brutalism',          accent: '#facc15', ring: 'ring-yellow-400' },
  { id: 'cyberpunk',     name: 'Cyberpunk',              accent: '#e879f9', ring: 'ring-fuchsia-400' },
  { id: 'gradient',      name: 'Gradient Premium',       accent: '#f472b6', ring: 'ring-pink-400' },
  { id: 'modern-saas',   name: 'Modern SaaS',            accent: '#22d3ee', ring: 'ring-cyan-300' },
];

interface ThemeSelectorProps {
  selectedTheme: string;
  onSelect: (themeId: string) => void;
}

export default function ThemeSelector({ selectedTheme, onSelect }: ThemeSelectorProps) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-300 ml-1">Select Design Theme</label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {themes.map((theme) => {
          const isSelected = selectedTheme === theme.id;
          return (
            <motion.button
              key={theme.id}
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(theme.id)}
              className={`relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'border-primary-500 bg-white/10 shadow-lg shadow-primary-500/10'
                  : 'border-zinc-800 bg-black/40 hover:border-zinc-600'
              }`}
            >
              <div
                className="w-7 h-7 rounded-full mb-2 shadow-lg border border-white/20"
                style={{ backgroundColor: theme.accent }}
              />
              <span className="text-[11px] font-medium text-center text-zinc-300 leading-tight">
                {theme.name}
              </span>

              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5"
                >
                  <div className="bg-primary-500 rounded-full p-0.5 shadow-md">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
