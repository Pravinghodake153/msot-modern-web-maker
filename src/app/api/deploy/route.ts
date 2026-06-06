import { NextResponse } from 'next/server';
import { deployToVercel } from '@/lib/vercel';
import { generateHtmlFromJson } from '@/lib/html-generator';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { redesignContent, theme, projectId } = await req.json();

    if (!redesignContent) {
      return NextResponse.json({ error: 'No redesign content provided' }, { status: 400 });
    }

    // Load Vercel token from settings if available
    const settings = await prisma.settings.findUnique({ where: { id: 'global' } });
    const vercelToken = settings?.vercelToken || undefined;

    const htmlContent = generateHtmlFromJson(redesignContent, theme || 'glass-dark');
    const projectName = `ai-redesign-${Date.now()}`;

    const result = await deployToVercel(
      [{ file: 'index.html', data: htmlContent }],
      projectName,
      vercelToken
    );

    const deployedUrl = `https://${result.url}`;

    // Save Vercel URL to the database if projectId is provided
    if (projectId) {
      try {
        await prisma.project.update({
          where: { id: projectId },
          data: { vercelUrl: deployedUrl },
        });
        console.log(`[Deploy] ✅ Saved vercelUrl to project ${projectId}`);
      } catch (dbErr: any) {
        console.warn(`[Deploy] Could not update project in DB:`, dbErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      url: deployedUrl,
      deploymentId: result.id,
    });
  } catch (error: any) {
    console.error('[Deploy] Error:', error.message);
    return NextResponse.json(
      { error: error.message || 'Deployment failed' },
      { status: 500 }
    );
  }
}
