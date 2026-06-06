import { NextResponse } from 'next/server';
import { callLLM } from '@/lib/llm-client';
// System prompt imports happen dynamically below (line ~231)
import { prisma } from '@/lib/prisma';

export const maxDuration = 60;

// ── URL Validation ───────────────────────────────────────────────────────────

function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// ── Structured Scraping ──────────────────────────────────────────────────────

interface ScrapedData {
  title: string;
  metaDescription: string;
  headings: { level: string; text: string }[];
  bodyText: string;
  linkCount: number;
  imageCount: number;
  hasContactForm: boolean;
  navigation: string[];
  images: string[];
}

async function scrapeWebsite(url: string): Promise<ScrapedData> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  const defaultResult: ScrapedData = {
    title: '',
    metaDescription: '',
    headings: [],
    bodyText: '',
    linkCount: 0,
    imageCount: 0,
    hasContactForm: false,
    navigation: [],
    images: [],
  };

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; AI-Web-Builder/1.0; +https://ai-web-builder.vercel.app)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
      redirect: 'follow',
    });

    if (!res.ok) {
      console.warn(`[Scrape] HTTP ${res.status} for ${url}`);
      return { ...defaultResult, bodyText: `Could not fetch website (HTTP ${res.status}).` };
    }

    const html = await res.text();
    const cheerio = await import('cheerio');
    const $ = cheerio.load(html);

    // Extract structured metadata
    const title = $('title').first().text().trim();
    const metaDescription =
      $('meta[name="description"]').attr('content')?.trim() || '';

    // Extract headings hierarchy
    const headings: { level: string; text: string }[] = [];
    $('h1, h2, h3').each((_, el) => {
      const text = $(el).text().trim();
      if (text) headings.push({ level: el.tagName, text: text.slice(0, 200) });
    });

    // Extract navigation links
    const navigation: string[] = [];
    $('nav a, header a').each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length < 50) navigation.push(text);
    });

    // Count elements
    const linkCount = $('a').length;
    const imageCount = $('img').length;
    
    // Extract images
    const images: string[] = [];
    try {
      const baseUrl = new URL(url);
      $('img').each((_, el) => {
        const src = $(el).attr('src');
        if (src) {
          try {
            const fullUrl = new URL(src, baseUrl).href;
            if (!fullUrl.startsWith('data:') && !fullUrl.endsWith('.svg')) {
              images.push(fullUrl);
            }
          } catch {}
        }
      });
    } catch {}
    const hasContactForm =
      $('form').length > 0 ||
      $('input[type="email"]').length > 0 ||
      $('textarea').length > 0;

    // Extract clean body text
    $('script, style, noscript, iframe, svg, path, link, meta').remove();
    const bodyText = $('body')
      .text()
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 25000);

    return {
      title,
      metaDescription,
      headings: headings.slice(0, 30),
      bodyText,
      linkCount,
      imageCount,
      hasContactForm,
      navigation: [...new Set(navigation)].slice(0, 15),
      images: [...new Set(images)].slice(0, 10),
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      console.warn(`[Scrape] Timeout after 10s for ${url}`);
      return { ...defaultResult, bodyText: 'Website took too long to respond (10s timeout).' };
    }
    console.warn(`[Scrape] Error: ${err.message}`);
    return { ...defaultResult, bodyText: `Could not fetch website: ${err.message}` };
  } finally {
    clearTimeout(timeout);
  }
}

// ── API Route ────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const { url, theme, instructions, advancedSettings } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required.' }, { status: 400 });
    }

    if (!isValidUrl(url)) {
      return NextResponse.json(
        { error: 'Please enter a valid URL starting with http:// or https://' },
        { status: 400 }
      );
    }

    // Step 0: Fetch Global Settings
    const settings = await prisma.settings.findUnique({ where: { id: 'global' } });
    const preferredModel = settings?.preferredModel || 'auto';
    const openRouterKey = settings?.openRouterKey || undefined;
    const geminiKey = settings?.geminiKey || undefined;
    const autoVercelDeploy = settings?.autoVercelDeploy || false;
    const vercelToken = settings?.vercelToken || undefined;

    // Step 1: Scrape
    console.log(`[Analyze] Scraping ${url}...`);
    const scraped = await scrapeWebsite(url);

    // Step 2: Build structured user prompt
    const userPromptParts = [
      `## Target Website`,
      `URL: ${url}`,
      `Title: ${scraped.title || 'Unknown'}`,
      `Meta Description: ${scraped.metaDescription || 'None'}`,
      `Navigation Links: ${scraped.navigation.join(', ') || 'None found'}`,
      `Total Links: ${scraped.linkCount}`,
      `Total Images: ${scraped.imageCount}`,
      `Extracted Image URLs: ${scraped.images.join(', ') || 'None found'}`,
      `Has Contact Form: ${scraped.hasContactForm ? 'Yes' : 'No'}`,
      '',
      `## Heading Structure`,
      ...scraped.headings.map((h) => `${h.level.toUpperCase()}: ${h.text}`),
      '',
      `## Selected Theme: ${theme || 'glass-dark'}`,
      '',
      instructions ? `## User Instructions\n${instructions}\n` : '',
    ];

    // Step 2b: Inject Advanced Customization if provided
    if (advancedSettings) {
      userPromptParts.push(`## Advanced Website Goal`);
      userPromptParts.push(`The user's primary business objective is: ${advancedSettings.websiteGoal || 'Modern Redesign'}`);
      userPromptParts.push(`Prioritize every design decision according to this objective.`);
      
      if (advancedSettings.targetAudience) userPromptParts.push(`Target Audience: ${advancedSettings.targetAudience}`);
      if (advancedSettings.brandPersonality) userPromptParts.push(`Brand Personality: ${advancedSettings.brandPersonality}`);
      if (advancedSettings.contentTone) userPromptParts.push(`Content Tone: ${advancedSettings.contentTone}`);
      if (advancedSettings.ctaStyle) userPromptParts.push(`CTA Style: ${advancedSettings.ctaStyle}`);
      if (advancedSettings.mediaUsageMode) userPromptParts.push(`Media Usage Mode: ${advancedSettings.mediaUsageMode}`);
      if (advancedSettings.sectionPriority) userPromptParts.push(`Section Priority: ${advancedSettings.sectionPriority}`);
      if (advancedSettings.additionalInstructions) userPromptParts.push(`Additional Instructions: ${advancedSettings.additionalInstructions}`);
      
      userPromptParts.push('');
      
      // Multi-image injection
      const images = Array.isArray(advancedSettings.images) ? advancedSettings.images : [];
      if (images.length > 0) {
        userPromptParts.push(`## User-Uploaded Images (${images.length} images)`);
        userPromptParts.push(`The user has uploaded custom images. You MUST use these image URLs in the redesign components (hero imageUrl, about imageUrl, services imageUrl, etc.).`);
        userPromptParts.push(`Analyze each image and determine the best placement based on visual impact, readability, and conversion potential.`);
        userPromptParts.push(`Possible placements: Hero Background, Hero Side Visual, About Section, Gallery, Feature Section, Services Section, Testimonial Section, Contact Section.`);
        userPromptParts.push(`If an image has specific user instructions, follow them. Otherwise, choose the placement that maximizes user experience.`);
        userPromptParts.push(`Never force image placement. If an image is unsuitable, select a better location.`);
        userPromptParts.push('');
        
        images.forEach((img: any, index: number) => {
          userPromptParts.push(`Image ${index + 1}:`);
          userPromptParts.push(`  URL: ${img.url}`);
          if (img.instructions) {
            userPromptParts.push(`  User Instructions: ${img.instructions}`);
          }
        });
        userPromptParts.push('');
      }
    }

    userPromptParts.push(`## Page Content`);
    userPromptParts.push(scraped.bodyText);

    const userPrompt = userPromptParts.filter(Boolean).join('\n');

    // Step 3: Run Audit & Site Map Generation
    console.log(`[Analyze] Calling LLM for Audit & Site Map (Model: ${preferredModel})...`);
    const { AUDIT_SYSTEM_PROMPT, PAGE_GENERATION_SYSTEM_PROMPT } = await import('@/lib/system-prompt');
    const auditResponse = await callLLM({
      systemPrompt: AUDIT_SYSTEM_PROMPT,
      userPrompt,
      preferredModel,
      openRouterKey,
      geminiKey,
    });

    console.log(`[Analyze] ✅ Audit generated via ${auditResponse.provider}`);
    const auditResult = validateAuditResponse(auditResponse.json);
    
    let pagesToGenerate = Array.isArray(auditResult.siteMap?.pages) 
      ? auditResult.siteMap.pages.slice(0, 4) 
      : ['Home'];
    if (pagesToGenerate.length === 0) pagesToGenerate = ['Home'];

    const generatedPages: Record<string, any> = {};

    // Step 4: Run Page Generation Chunking
    for (const pageName of pagesToGenerate) {
      console.log(`[Analyze] Calling LLM for Page: ${pageName}...`);
      const pagePrompt = `${userPrompt}\n\n## TASK: GENERATE HIGH-CONVERTING PREMIUM COMPONENTS FOR THIS SPECIFIC PAGE: "${pageName}"`;
      
      try {
        const pageResponse = await callLLM({
          systemPrompt: PAGE_GENERATION_SYSTEM_PROMPT,
          userPrompt: pagePrompt,
          preferredModel,
          openRouterKey,
          geminiKey,
        });
        generatedPages[pageName] = pageResponse.json;
        console.log(`[Analyze] ✅ Page '${pageName}' generated via ${pageResponse.provider}`);
      } catch (err) {
        console.warn(`[Analyze] Failed to generate page ${pageName}`, err);
        // Fallback empty page
        generatedPages[pageName] = { components: ['Hero'], hero: { headline: pageName } };
      }
    }

    // Step 5: Combine into final result structure
    const result = {
      audit: auditResult.audit,
      overallScore: auditResult.overallScore,
      analysis: auditResult.analysis,
      issues: auditResult.issues,
      redesignContent: {
        siteMap: auditResult.siteMap,
        pages: generatedPages
      }
    };

    // Step 6: Save to Database
    let projectId = null;
    let deployedUrl = null;

    try {
      const projectData: any = {
        url,
        theme,
        instructions,
        status: 'COMPLETED',
        audit: {
          create: {
            scores: result.audit,
            analysis: result.analysis,
            issues: result.issues,
            redesignContent: result.redesignContent,
          },
        },
      };

      const project = await prisma.project.create({ data: projectData });
      projectId = project.id;
      console.log(`[Analyze] ✅ Saved to DB: Project ${projectId}`);

      // Step 7: Auto Deploy if enabled
      if (autoVercelDeploy) {
        console.log(`[Analyze] 🚀 Auto-deploying to Vercel...`);
        try {
          const { generateHtmlFromJson } = await import('@/lib/html-generator');
          const { deployToVercel } = await import('@/lib/vercel');
          
          const htmlContent = generateHtmlFromJson(result.redesignContent, theme);
          const domainName = new URL(url).hostname.replace(/[^a-z0-9]/gi, '');
          const projectName = `ai-redesign-${domainName}-${projectId.split('-')[0]}`;
          
          const deployRes = await deployToVercel(
            [{ file: 'index.html', data: htmlContent }],
            projectName,
            vercelToken
          );
          
          deployedUrl = deployRes.url;
          console.log(`[Analyze] ✅ Auto-deployed to ${deployedUrl}`);
          
          // Update project with Vercel URL
          await prisma.project.update({
            where: { id: projectId },
            data: { vercelUrl: deployedUrl },
          });
        } catch (deployErr: any) {
          console.error(`[Analyze] ❌ Auto-deploy failed:`, deployErr.message);
        }
      }

    } catch (dbErr: any) {
      console.error('[Analyze] Failed to save to database:', dbErr.message);
    }

    return NextResponse.json({
      success: true,
      provider: auditResponse.provider,
      model: auditResponse.model,
      projectId,
      result,
      vercelUrl: deployedUrl,
    });
  } catch (error: any) {
    console.error('[Analyze] Error:', error.message);
    return NextResponse.json(
      {
        error:
          error.message ||
          'An error occurred during analysis. Please try again.',
      },
      { status: 500 }
    );
  }
}

// ── Response Validation ──────────────────────────────────────────────────────

function validateAuditResponse(raw: any): any {
  return {
    audit: {
      uiUx: Number(raw?.audit?.uiUx) || 50,
      accessibility: Number(raw?.audit?.accessibility) || 50,
      seo: Number(raw?.audit?.seo) || 50,
      mobile: Number(raw?.audit?.mobile) || 50,
      conversion: Number(raw?.audit?.conversion) || 50,
      trust: Number(raw?.audit?.trust) || 50,
    },
    overallScore: Number(raw?.overallScore) || 50,
    analysis:
      typeof raw?.analysis === 'string'
        ? raw.analysis
        : 'Analysis completed successfully.',
    issues: {
      critical: Array.isArray(raw?.issues?.critical) ? raw.issues.critical : [],
      major: Array.isArray(raw?.issues?.major) ? raw.issues.major : [],
      minor: Array.isArray(raw?.issues?.minor) ? raw.issues.minor : [],
    },
    siteMap: raw?.siteMap || {
      pages: ['Home'],
      navbar: { logo: 'Brand', links: ['Home'], cta: 'Get Started' },
      footer: { copyright: `© ${new Date().getFullYear()}`, links: [] },
    },
  };
}
