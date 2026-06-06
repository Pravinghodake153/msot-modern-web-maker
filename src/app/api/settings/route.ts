import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const settings = await prisma.settings.findUnique({
      where: { id: 'global' },
    });
    
    // Return default settings if none exist
    if (!settings) {
      return NextResponse.json({
        preferredModel: 'auto',
        autoVercelDeploy: false,
        vercelToken: '',
        openRouterKey: '',
        geminiKey: '',
      });
    }

    return NextResponse.json(settings);
  } catch (error: any) {
    console.error('[Settings] Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    
    const settings = await prisma.settings.upsert({
      where: { id: 'global' },
      update: {
        preferredModel: data.preferredModel,
        autoVercelDeploy: data.autoVercelDeploy,
        vercelToken: data.vercelToken,
        openRouterKey: data.openRouterKey,
        geminiKey: data.geminiKey,
      },
      create: {
        id: 'global',
        preferredModel: data.preferredModel || 'auto',
        autoVercelDeploy: data.autoVercelDeploy || false,
        vercelToken: data.vercelToken || '',
        openRouterKey: data.openRouterKey || '',
        geminiKey: data.geminiKey || '',
      },
    });

    return NextResponse.json(settings);
  } catch (error: any) {
    console.error('[Settings] Error updating settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
