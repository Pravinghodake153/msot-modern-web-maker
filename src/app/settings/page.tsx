'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, ArrowLeft, Loader2, Key, Globe, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [preferredModel, setPreferredModel] = useState('auto');
  const [autoVercelDeploy, setAutoVercelDeploy] = useState(false);
  const [vercelToken, setVercelToken] = useState('');
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        setPreferredModel(data.preferredModel || 'auto');
        setAutoVercelDeploy(data.autoVercelDeploy || false);
        setVercelToken(data.vercelToken || '');
        setOpenRouterKey(data.openRouterKey || '');
        setGeminiKey(data.geminiKey || '');
        setLoading(false);
      })
      .catch(() => {
        setMessage({ type: 'error', text: 'Failed to load settings.' });
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredModel,
          autoVercelDeploy,
          vercelToken,
          openRouterKey,
          geminiKey
        }),
      });

      if (!res.ok) throw new Error('Failed to save settings');
      
      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen pb-20 relative overflow-hidden flex flex-col items-center pt-24 px-6">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold-600/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-3xl z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Studio
        </Link>

        <div className="flex items-center gap-3 mb-10">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-primary-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">Studio Settings</h1>
            <p className="text-zinc-400">Configure AI models, keys, and automated deployments.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-8">
            
            {/* AI Model Settings */}
            <div className="glass-panel p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-6">
                <Cpu className="w-5 h-5 text-fuchsia-400" />
                <h2 className="text-xl font-semibold">AI Generation Logic</h2>
              </div>
              
              <div className="space-y-3">
                <label className="block text-sm font-medium text-zinc-300">
                  Preferred Model
                </label>
                <select
                  value={preferredModel}
                  onChange={(e) => setPreferredModel(e.target.value)}
                  className="w-full px-5 py-4 bg-black/50 border border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white"
                >
                  <option value="auto">Auto (Gemini → Claude → GPT-4o-mini Fallback)</option>
                  <option value="gemini-2.0-flash">Strict: Google Gemini 2.0 Flash</option>
                  <option value="anthropic/claude-3.5-haiku">Strict: Anthropic Claude 3.5 Haiku</option>
                  <option value="openai/gpt-4o-mini">Strict: OpenAI GPT-4o Mini</option>
                </select>
                <p className="text-xs text-zinc-500 ml-1">Strict modes will skip fallbacks and immediately fail if the model hits rate limits.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-300">
                    Custom OpenRouter Key <span className="text-zinc-600 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="password"
                    value={openRouterKey}
                    onChange={(e) => setOpenRouterKey(e.target.value)}
                    placeholder="sk-or-v1-..."
                    className="w-full px-5 py-3 bg-black/50 border border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-300">
                    Custom Gemini Key <span className="text-zinc-600 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-5 py-3 bg-black/50 border border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                  />
                </div>
              </div>
            </div>

            {/* Vercel Deployment Settings */}
            <div className="glass-panel p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-6">
                <Globe className="w-5 h-5 text-emerald-400" />
                <h2 className="text-xl font-semibold">Vercel Auto-Deploy</h2>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-black/30 rounded-2xl border border-white/5">
                <div>
                  <h3 className="font-medium text-white">Enable Auto Deployment</h3>
                  <p className="text-sm text-zinc-400">Automatically push generated websites to Vercel instantly.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={autoVercelDeploy}
                    onChange={(e) => setAutoVercelDeploy(e.target.checked)}
                  />
                  <div className="w-14 h-7 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              {autoVercelDeploy && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
                  <label className="block text-sm font-medium text-zinc-300">
                    Vercel Access Token
                  </label>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="password"
                      required
                      value={vercelToken}
                      onChange={(e) => setVercelToken(e.target.value)}
                      placeholder="Enter your Vercel token"
                      className="w-full pl-11 pr-5 py-4 bg-black/50 border border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-white"
                    />
                  </div>
                  <p className="text-xs text-zinc-500 ml-1">Required for auto-deploy. Get it from your Vercel account settings.</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4">
              <div className="h-10 flex items-center">
                {message.text && (
                  <span className={`text-sm font-medium ${message.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {message.text}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-8 py-3 bg-white text-black rounded-xl font-semibold hover:bg-zinc-200 transition-colors disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Configuration
              </button>
            </div>

          </form>
        )}
      </div>
    </main>
  );
}
