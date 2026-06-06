'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Loader2, Globe, Cpu, Palette, CheckCircle, History, Layout, Settings } from 'lucide-react';
import Link from 'next/link';
import ThemeSelector from '@/components/ThemeSelector';
import ResultsDisplay from '@/components/ResultsDisplay';
import AdvancedSettings, { AdvancedSettingsData } from '@/components/AdvancedSettings';

const PROGRESS_STEPS = [
  { icon: Globe, label: 'Scraping website content & extracting media...', duration: 8000 },
  { icon: Cpu, label: 'Running comprehensive UX & SEO audit...', duration: 15000 },
  { icon: Palette, label: 'Architecting multi-page site structure...', duration: 25000 },
  { icon: Sparkles, label: 'Generating Core Pages (Home, About)...', duration: 40000 },
  { icon: Layout, label: 'Generating Inner Pages (Services, Features)...', duration: 30000 },
  { icon: CheckCircle, label: 'Finalizing premium aesthetics & routing...', duration: 5000 },
];

export default function Home() {
  const [url, setUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [advancedSettings, setAdvancedSettings] = useState<AdvancedSettingsData>({
    images: [],
    websiteGoal: 'Modern Redesign',
    targetAudience: '',
    brandPersonality: '',
    contentTone: '',
    ctaStyle: '',
    mediaUsageMode: 'Balanced',
    sectionPriority: '',
    additionalInstructions: ''
  });
  const [theme, setTheme] = useState('glass-dark');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progressStep, setProgressStep] = useState(0);
  const progressTimer = useRef<NodeJS.Timeout | null>(null);

  // Initialize state from URL params if remixing from history
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const queryUrl = params.get('url');
      const queryTheme = params.get('theme');
      if (queryUrl) setUrl(decodeURIComponent(queryUrl));
      if (queryTheme) setTheme(decodeURIComponent(queryTheme));
    }
  }, []);

  // Step-by-step progress animation
  useEffect(() => {
    if (loading) {
      setProgressStep(0);
      let step = 0;

      const advance = () => {
        step++;
        if (step < PROGRESS_STEPS.length) {
          setProgressStep(step);
          progressTimer.current = setTimeout(advance, PROGRESS_STEPS[step].duration);
        }
      };

      progressTimer.current = setTimeout(advance, PROGRESS_STEPS[0].duration);
    } else {
      if (progressTimer.current) clearTimeout(progressTimer.current);
      setProgressStep(0);
    }

    return () => {
      if (progressTimer.current) clearTimeout(progressTimer.current);
    };
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, theme, instructions, advancedSettings }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to analyze website');
      }

      if (data.vercelUrl) {
        data.result.vercelUrl = data.vercelUrl;
      }
      setProjectId(data.projectId || null);
      setResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setProjectId(null);
    setError(null);
  };

  return (
    <main className="min-h-screen pb-20 relative overflow-hidden flex flex-col items-center">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Navigation */}
      <div className="absolute top-0 w-full px-6 py-4 flex justify-end z-50 gap-2">
        <Link 
          href="/history" 
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
        >
          <History className="w-4 h-4" />
          History
        </Link>
        <Link 
          href="/settings" 
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
      </div>

      <div className="w-full max-w-5xl mx-auto px-6 pt-24 z-10">
        {/* Hero Header — always visible */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-primary-500/30 text-primary-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI Website Transformation Studio</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6">
            Redesign Any Website <br />
            <span className="text-gradient-gold">In Seconds.</span>
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            Input a URL, choose your premium aesthetic, and let our AI architect completely
            transform your digital presence for better conversions and trust.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-2xl mx-auto glass-panel p-8 rounded-3xl"
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-2">
                  <label htmlFor="url" className="block text-sm font-medium text-zinc-300 ml-1">
                    Website URL
                  </label>
                  <input
                    id="url"
                    type="url"
                    required
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={loading}
                    className="w-full px-5 py-4 bg-black/50 border border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder:text-zinc-600 text-white disabled:opacity-50"
                  />
                </div>

                <ThemeSelector selectedTheme={theme} onSelect={setTheme} />

                <div className="space-y-2">
                  <label htmlFor="instructions" className="block text-sm font-medium text-zinc-300 ml-1">
                    Optional Instructions
                  </label>
                  <textarea
                    id="instructions"
                    placeholder="E.g., Make it feel more enterprise, emphasize the contact form..."
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={3}
                    disabled={loading}
                    className="w-full px-5 py-4 bg-black/50 border border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder:text-zinc-600 text-white resize-none disabled:opacity-50"
                  />
                </div>

                {/* Advanced Settings Accordion */}
                <AdvancedSettings data={advancedSettings} onChange={setAdvancedSettings} />

                {/* Error Display */}
                {error && (
                  <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-200 text-sm">
                    {error}
                  </div>
                )}

                {/* Loading Progress */}
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3 p-4 bg-primary-900/10 border border-primary-500/20 rounded-2xl"
                  >
                    {PROGRESS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const isActive = i === progressStep;
                      const isDone = i < progressStep;

                      return (
                        <div
                          key={i}
                          className={`flex items-center gap-3 transition-all duration-300 ${
                            isActive
                              ? 'text-white'
                              : isDone
                                ? 'text-emerald-400'
                                : 'text-zinc-600'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : isActive ? (
                            <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
                          ) : (
                            <Icon className="w-4 h-4" />
                          )}
                          <span className="text-sm">{step.label}</span>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loading || !url}
                  className="w-full relative group overflow-hidden rounded-2xl p-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-primary-500 via-fuchsia-500 to-gold-500 rounded-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative flex items-center justify-center gap-2 bg-black px-8 py-4 rounded-[15px] transition-all duration-300 group-hover:bg-opacity-0 group-hover:text-white font-semibold text-zinc-200">
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing &amp; Redesigning...
                      </>
                    ) : (
                      <>
                        Generate Premium Redesign
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </div>
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ResultsDisplay
                result={result}
                url={url}
                theme={theme}
                projectId={projectId}
                onReset={handleReset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
