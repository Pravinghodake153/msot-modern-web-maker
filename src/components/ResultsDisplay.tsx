'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactCompareSlider } from 'react-compare-slider';
import {
  RefreshCw,
  ArrowUpRight,
  Loader2,
  Copy,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  ChevronDown,
  ExternalLink,
  Maximize,
  Code2,
  X,
} from 'lucide-react';
import PreviewRenderer from '@/components/PreviewRenderer';
import { generateHtmlFromJson } from '@/lib/html-generator';

interface ResultsDisplayProps {
  result: any;
  url: string;
  theme: string;
  projectId?: string | null;
  onReset?: () => void;
}

export default function ResultsDisplay({ result, url, theme, projectId, onReset }: ResultsDisplayProps) {
  const audit = result?.audit || {};
  const overallScore = result?.overallScore ?? 0;
  const analysis = result?.analysis || '';
  const issues = result?.issues || {};
  const redesignContent = result?.redesignContent;

  const [deploying, setDeploying] = useState(false);
  const [deployUrl, setDeployUrl] = useState<string | null>(result?.vercelUrl || null);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showIssues, setShowIssues] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleLocalPreview = async () => {
    setPreviewing(true);
    setDeployError(null);
    try {
      const res = await fetch('/api/generate-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ redesignContent, theme }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate preview HTML');
      }
      
      // Open in new window
      const newWin = window.open('', '_blank');
      if (newWin) {
        newWin.document.write(data.html);
        newWin.document.close();
      } else {
        throw new Error('Popup blocked. Please allow popups for this site.');
      }
    } catch (err: any) {
      setDeployError(err.message || 'Local preview failed.');
    } finally {
      setPreviewing(false);
    }
  };

  const handleDeploy = async () => {
    setDeploying(true);
    setDeployError(null);
    try {
      const res = await fetch('/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ redesignContent, theme, projectId }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Deployment failed');
      }
      if (data.url) setDeployUrl(data.url);
    } catch (err: any) {
      setDeployError(err.message || 'Deployment failed. Please try again.');
    } finally {
      setDeploying(false);
    }
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-green-400';
    if (score >= 60) return 'from-amber-500 to-yellow-400';
    return 'from-red-500 to-orange-400';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs Work';
  };

  const totalIssues =
    (issues.critical?.length || 0) +
    (issues.major?.length || 0) +
    (issues.minor?.length || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-6xl mx-auto space-y-8 pb-16"
    >
      {/* ── Top Bar ────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white">
            Transformation Complete
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            AI audit &amp; redesign for{' '}
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
              {new URL(url).hostname}
            </a>
          </p>
        </div>
        {onReset ? (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            New Transformation
          </button>
        ) : (
          <a
            href={`/?url=${encodeURIComponent(url)}&theme=${encodeURIComponent(theme)}`}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            New Transformation
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left Column: Scores ──────────────── */}
        <div className="space-y-6">
          {/* Overall Score Ring */}
          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-lg font-semibold text-white mb-4">Overall Score</h3>
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-36 h-36">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="8" />
                  <motion.circle
                    cx="60" cy="60" r="52" fill="none"
                    stroke="url(#scoreGrad)" strokeWidth="8"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: '0 327' }}
                    animate={{ strokeDasharray: `${(overallScore / 100) * 327} 327` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#d4af37" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span
                    className="text-4xl font-bold text-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    {overallScore}
                  </motion.span>
                  <span className="text-xs text-zinc-500">/ 100</span>
                </div>
              </div>
            </div>
            <p className="text-center text-sm text-zinc-400">
              {getScoreLabel(overallScore)}
            </p>
          </div>

          {/* Audit Breakdown */}
          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-lg font-semibold text-white mb-5">Audit Breakdown</h3>
            <div className="space-y-4">
              {Object.entries(audit).map(([key, value]: [string, any]) => {
                const score = Number(value) || 0;
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-zinc-400 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="font-semibold text-white">{score}</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(score, 100)}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className={`bg-gradient-to-r ${getScoreColor(score)} h-2 rounded-full`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Analysis */}
          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-lg font-semibold text-white mb-3">AI Analysis</h3>
            <p className="text-zinc-300 text-sm leading-relaxed">
              {typeof analysis === 'string' && analysis.length > 0
                ? analysis
                : 'Successfully analyzed website and generated premium transformation.'}
            </p>
          </div>

          {/* Issues Panel */}
          {totalIssues > 0 && (
            <div className="glass-panel rounded-3xl overflow-hidden">
              <button
                onClick={() => setShowIssues(!showIssues)}
                className="w-full flex items-center justify-between p-6 text-left cursor-pointer hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <h3 className="text-lg font-semibold text-white">Issues Found</h3>
                  <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                    {totalIssues}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 transition-transform ${showIssues ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {showIssues && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4 overflow-hidden"
                  >
                    <IssueList items={issues.critical} level="critical" />
                    <IssueList items={issues.major} level="major" />
                    <IssueList items={issues.minor} level="minor" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* ── Right Column: Visual + Output ────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Before / After Compare Slider */}
          <div className="glass-panel p-2 rounded-3xl overflow-hidden relative min-h-[500px]">
            <div className="absolute top-5 left-5 z-20 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-white border border-zinc-700">
              Before / After
            </div>
            
            {!isMounted ? (
              <div className="w-full h-[500px] bg-zinc-900 rounded-[20px] animate-pulse" />
            ) : (
              <ReactCompareSlider
                itemOne={
                  iframeError ? (
                    <div className="w-full h-[500px] bg-zinc-900 flex flex-col items-center justify-center gap-3">
                      <ExternalLink className="w-8 h-8 text-zinc-600" />
                      <p className="text-zinc-500 text-sm font-mono">Original: {new URL(url).hostname}</p>
                      <p className="text-zinc-600 text-xs text-center max-w-[250px] mb-2">This site blocks embedded previews (X-Frame-Options).</p>
                      <a 
                        href={url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors border border-zinc-700"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open Original in New Tab
                      </a>
                    </div>
                  ) : (
                    <div className="w-full h-[500px] relative bg-zinc-900">
                      <iframe
                        src={url}
                        className="w-[1280px] h-[960px] border-0 origin-top-left"
                        style={{ transform: 'scale(0.39)', transformOrigin: 'top left' }}
                        sandbox="allow-same-origin"
                        loading="lazy"
                        onError={() => setIframeError(true)}
                        onLoad={(e) => {
                          try {
                            const iframe = e.currentTarget;
                            if (!iframe.contentDocument?.body?.innerHTML) {
                              setIframeError(true);
                            }
                          } catch {
                            // Cross-origin
                          }
                        }}
                      />
                    </div>
                  )
                }
                itemTwo={
                  <div className="w-full h-[500px] overflow-hidden">
                    <PreviewRenderer content={redesignContent} theme={theme} />
                  </div>
                }
                className="rounded-[20px] w-full"
              />
            )}
          </div>

          {/* Action Buttons + Deploy */}
          <div className="glass-panel p-6 rounded-3xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              <h3 className="text-lg font-semibold text-white">Generated Architecture</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyJson}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-all cursor-pointer"
                >
                  {copied ? (
                    <><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Copied</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" /> Copy JSON</>
                  )}
                </button>
                <button
                  onClick={handleLocalPreview}
                  disabled={previewing}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {previewing ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Preparing...</>
                  ) : (
                    <><Maximize className="w-3.5 h-3.5" /> Fullscreen Preview</>
                  )}
                </button>
                <button
                  onClick={() => setShowSource(true)}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-all cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" /> View HTML
                </button>
                <button
                  onClick={handleDeploy}
                  disabled={deploying}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deploying ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Deploying...</>
                  ) : (
                    <><ArrowUpRight className="w-3.5 h-3.5" /> Deploy to Vercel</>
                  )}
                </button>
              </div>
            </div>

            {/* Deploy success */}
            {deployUrl && (
              <div className="mb-4 p-3 bg-emerald-900/20 border border-emerald-500/30 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-emerald-300">Deployed: </span>
                <a
                  href={deployUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 underline hover:text-emerald-300 truncate"
                >
                  {deployUrl}
                </a>
              </div>
            )}

            {/* Deploy error */}
            {deployError && (
              <div className="mb-4 p-3 bg-red-900/20 border border-red-500/30 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span className="text-red-300">{deployError}</span>
              </div>
            )}

            <div className="bg-black/60 rounded-xl p-4 overflow-auto max-h-[500px] border border-zinc-800">
              <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">
                {JSON.stringify(redesignContent, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Source Code Modal */}
      <AnimatePresence>
        {showSource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowSource(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-5xl max-h-[90vh] glass-panel border border-zinc-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-900/50">
                <div className="flex items-center gap-3">
                  <Code2 className="w-5 h-5 text-primary-400" />
                  <h2 className="text-lg font-semibold text-white">Generated HTML Source</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generateHtmlFromJson(redesignContent, theme));
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm text-zinc-300 transition-colors"
                  >
                    <Copy className="w-4 h-4" /> Copy HTML
                  </button>
                  <button
                    onClick={() => setShowSource(false)}
                    className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-auto flex-1 bg-[#0a0a0a]">
                <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">
                  {generateHtmlFromJson(redesignContent, theme)}
                </pre>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Issues sub-component ─────────────────────────────────────────────────────

function IssueList({ items, level }: { items?: string[]; level: 'critical' | 'major' | 'minor' }) {
  if (!items || items.length === 0) return null;

  const config = {
    critical: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Critical' },
    major:    { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Major' },
    minor:    { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Minor' },
  }[level];

  const Icon = config.icon;

  return (
    <div>
      <p className={`text-xs font-semibold ${config.color} mb-2 uppercase tracking-wider`}>
        {config.label} ({items.length})
      </p>
      <div className="space-y-1.5">
        {items.map((issue, i) => (
          <div key={i} className={`flex items-start gap-2 p-2.5 rounded-lg ${config.bg}`}>
            <Icon className={`w-3.5 h-3.5 ${config.color} shrink-0 mt-0.5`} />
            <span className="text-zinc-300 text-xs">{issue}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
