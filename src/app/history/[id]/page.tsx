import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ChevronLeft, Sparkles } from 'lucide-react';
import ResultsDisplay from '@/components/ResultsDisplay';

export default async function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { audit: true },
  });

  if (!project || !project.audit) {
    return notFound();
  }

  // Reconstruct result object as expected by ResultsDisplay
  const scores = project.audit.scores as Record<string, number>;
  const overallScore = Math.round(
    Object.values(scores || {}).reduce((a, b) => a + Number(b), 0) / 6
  );

  const result = {
    audit: scores,
    overallScore,
    analysis: project.audit.analysis,
    issues: project.audit.issues,
    redesignContent: project.audit.redesignContent,
    vercelUrl: project.vercelUrl || null,
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-6">
          <Link href="/history" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="p-2 bg-primary-500/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-primary-400" />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight">AI Web Builder</span>
          </Link>
          <Link href="/history" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to History
          </Link>
        </div>
        <div className="animate-in fade-in zoom-in duration-500">
          <ResultsDisplay 
            result={result} 
            url={project.url} 
            theme={project.theme}
            projectId={project.id}
          />
        </div>
      </div>
    </main>
  );
}
