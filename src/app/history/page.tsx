import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Clock, ArrowRight, LayoutTemplate, ShieldCheck, Sparkles, ChevronLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const projects = await prisma.project.findMany({
    include: { audit: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-12 border-b border-zinc-800 pb-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="p-2 bg-primary-500/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-primary-400" />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight">AI Web Builder</span>
          </Link>
          <Link href="/" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Studio
          </Link>
        </div>
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
            <Clock className="w-6 h-6 text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-outfit">Studio History</h1>
            <p className="text-zinc-400 mt-1">View your past AI website redesigns and deployments.</p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl">
            <LayoutTemplate className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
            <p className="text-zinc-400 mb-6">You haven't generated any website redesigns yet.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-600 text-white hover:bg-primary-500 font-medium transition-all"
            >
              Start New Project <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/history/${project.id}`}
                className="glass-panel p-6 rounded-3xl group hover:border-primary-500/50 transition-all cursor-pointer flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-zinc-400 group-hover:text-primary-400 transition-colors" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold font-outfit text-white">
                      {project.audit && typeof project.audit.scores === 'object' && project.audit.scores !== null
                        ? Math.round(
                            Object.values(project.audit.scores as Record<string, number>).reduce((a, b) => a + Number(b), 0) / 6
                          )
                        : '--'}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      Score
                    </div>
                  </div>
                </div>

                <h3 className="font-semibold text-white mb-1 truncate" title={project.url}>
                  {project.url.replace(/^https?:\/\//, '')}
                </h3>
                
                <div className="flex items-center gap-2 text-xs text-zinc-400 mb-3">
                  <span className="capitalize">{project.theme.replace('-', ' ')}</span>
                  <span>•</span>
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>

                {project.vercelUrl && (
                  <div className="mb-4 flex items-center gap-2 text-xs">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    <span className="text-emerald-400 truncate">
                      Deployed ✓
                    </span>
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between text-sm text-primary-400 font-medium group-hover:text-primary-300">
                  View Results
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
