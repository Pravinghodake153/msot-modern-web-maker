import { NextResponse } from 'next/server';
import { generateHtmlFromJson } from '@/lib/html-generator';

export async function POST(req: Request) {
  try {
    const { redesignContent, theme } = await req.json();

    if (!redesignContent) {
      return NextResponse.json({ error: 'No redesign content provided' }, { status: 400 });
    }

    const htmlContent = generateHtmlFromJson(redesignContent, theme || 'glass-dark');

    return NextResponse.json({
      success: true,
      html: htmlContent,
    });
  } catch (error: any) {
    console.error('[Generate HTML] Error:', error.message);
    return NextResponse.json(
      { error: error.message || 'Failed to generate HTML' },
      { status: 500 }
    );
  }
}
