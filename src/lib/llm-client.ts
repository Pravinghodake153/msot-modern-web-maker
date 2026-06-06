/**
 * LLM Client with automatic Gemini key rotation, OpenRouter multi-model fallback,
 * and support for STRICT user model preferences.
 */

const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const LLM_TIMEOUT_MS = 55_000; // 55 seconds
const SCRAPE_TIMEOUT_MS = 10_000; // 10 seconds

const OPENROUTER_MODELS = [
  'anthropic/claude-3.5-haiku',
  'openai/gpt-4o-mini',
];

export interface LLMRequest {
  systemPrompt: string;
  userPrompt: string;
  onProgress?: (step: string) => void;
  preferredModel?: string;
  openRouterKey?: string;
  geminiKey?: string;
}

export interface LLMResponse {
  json: any;
  provider: 'gemini' | 'openrouter';
  model?: string;
  keyIndex?: number;
}

function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    const cleaned = text
      .replace(/^```(?:json)?\s*\n?/i, '')
      .replace(/\n?```\s*$/i, '')
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      throw new Error(`LLM returned invalid JSON. First 200 chars: ${text.slice(0, 200)}`);
    }
  }
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ ok: true; data: any } | { ok: false; retryable: boolean; isRateLimit?: boolean; error: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

  try {
    const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      const isRateLimit = res.status === 429;
      const retryable = isRateLimit || res.status === 403 || res.status === 503;
      return { ok: false, retryable, isRateLimit, error: `Gemini ${res.status}` };
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) return { ok: false, retryable: false, error: 'Empty response from Gemini' };

    return { ok: true, data: safeJsonParse(rawText) };
  } catch (err: any) {
    if (err.name === 'AbortError') return { ok: false, retryable: true, error: 'Gemini timed out' };
    return { ok: false, retryable: true, error: `Network error: ${err.message}` };
  } finally {
    clearTimeout(timeout);
  }
}

async function callOpenRouter(
  systemPrompt: string,
  userPrompt: string,
  preferredModel?: string,
  customKey?: string
): Promise<{ data: any; model: string }> {
  const apiKey = customKey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('No OpenRouter API key configured');

  const errors: string[] = [];
  const modelsToTry = preferredModel && preferredModel !== 'auto' ? [preferredModel] : OPENROUTER_MODELS;

  for (const model of modelsToTry) {
    console.log(`[LLM] Trying OpenRouter model: ${model}...`);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LLM_TIMEOUT_MS);

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.4,
        }),
      });

      if (!res.ok) {
        errors.push(`OpenRouter ${model} failed (${res.status})`);
        continue;
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        errors.push(`OpenRouter ${model}: empty response`);
        continue;
      }

      return { data: safeJsonParse(content), model };
    } catch (err: any) {
      errors.push(err.name === 'AbortError' ? `OpenRouter ${model}: timed out` : err.message);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error(`OpenRouter failed:\n${errors.join('\n')}`);
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

export async function callLLM(request: LLMRequest): Promise<LLMResponse> {
  const { systemPrompt, userPrompt, preferredModel = 'auto', openRouterKey, geminiKey } = request;
  const isStrictOpenRouter = preferredModel.includes('anthropic') || preferredModel.includes('openai');
  const isStrictGemini = preferredModel === 'gemini-2.0-flash';
  
  const errors: string[] = [];

  // Phase 1: Gemini (unless strict OpenRouter is chosen)
  if (!isStrictOpenRouter) {
    const rawKeys = process.env.GEMINI_API_KEYS || '';
    const geminiKeys = geminiKey ? [geminiKey] : rawKeys.split(',').map(k => k.trim()).filter(Boolean);

    for (let i = 0; i < geminiKeys.length; i++) {
      const maxRetries = 2;
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        const result = await callGemini(geminiKeys[i], systemPrompt, userPrompt);
        
        if (result.ok) return { json: result.data, provider: 'gemini', keyIndex: i };
        if (!result.retryable) {
          errors.push(result.error);
          break; // Next key
        }
        
        if (result.isRateLimit && attempt < maxRetries - 1) {
          await sleep(Math.min(2000 * Math.pow(2, attempt), 8000));
          continue; // Retry same key
        }
        break; // Next key
      }
    }
    
    if (isStrictGemini) {
      throw new Error(`Strict Gemini failed: ${errors.join(', ')}`);
    }
  }

  // Phase 2: OpenRouter
  try {
    const { data, model } = await callOpenRouter(systemPrompt, userPrompt, preferredModel, openRouterKey);
    return { json: data, provider: 'openrouter', model };
  } catch (err: any) {
    errors.push(err.message);
  }

  throw new Error(`All LLM providers failed:\n${errors.join('\n')}`);
}

export { LLM_TIMEOUT_MS, SCRAPE_TIMEOUT_MS };
