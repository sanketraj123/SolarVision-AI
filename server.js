import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const LANGUAGE_MAP = {
  en: { code: 'en', name: 'English', instruction: 'Respond in clear, natural English.' },
  hi: {
    code: 'hi',
    name: 'Hindi',
    instruction: 'Respond in clear, everyday Hindi using Devanagari script (हिन्दी). Keep technical units like kWp, kWh, m², and ₹ readable.'
  },
  mr: {
    code: 'mr',
    name: 'Marathi',
    instruction: 'Respond in clear, natural Marathi using Devanagari script (मराठी). Keep technical units like kWp, kWh, m², and ₹ readable.'
  }
};

const USER_TYPE_MAP = {
  homeowner: 'Individual Homeowner (residential rooftop)',
  society: 'Housing Society / Residential Community (shared rooftop & common-area / society load)',
  business: 'Small Business / Commercial Shop (daytime commercial tariff & load)'
};

function getApiKey() {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_google_ai_studio_api_key_here') return null;
  return key;
}

function getGeminiClient() {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function resolveLanguage(lang) {
  return LANGUAGE_MAP[lang] || LANGUAGE_MAP.en;
}

function formatContextBlock(ctx = {}, userType = 'homeowner') {
  const profileLabel = USER_TYPE_MAP[userType] || USER_TYPE_MAP.homeowner;
  const roof = Number(ctx.roof || 0);
  const usable = Number(ctx.usable || 0);
  const kwp = Number(ctx.kwp || 0);
  const panels = Number(ctx.panels || 0);
  const annual = Number(ctx.annual || 0);
  const savings = Number(ctx.savings || 0);
  const cost = Number(ctx.cost || 0);
  const payback = Number(ctx.payback || 0);
  const co2 = Number(ctx.co2 || 0);
  const monthlyBill = Number(ctx.monthlyBill || 0);

  return [
    `User Category: ${profileLabel}`,
    `Location: ${ctx.location || 'India'}`,
    `Rooftop Label: ${ctx.name || 'Selected Rooftop'}`,
    `Measured Roof Area: ${roof.toFixed(1)} m²`,
    `Usable Solar Area (80%): ${usable.toFixed(1)} m²`,
    `Estimated Capacity: ${kwp.toFixed(2)} kWp (${panels} panels @ 550 Wp each)`,
    `Estimated Annual Generation: ${Math.round(annual)} kWh/year`,
    `Estimated Installation Cost: ₹${Math.round(cost).toLocaleString('en-IN')} (before any subsidy)`,
    `Estimated Annual Savings: ₹${Math.round(savings).toLocaleString('en-IN')}/year`,
    `Simple Payback: ${payback.toFixed(1)} years`,
    `Annual CO2 Avoided: ${(co2 / 1000).toFixed(2)} tonnes/year (${Math.round(co2)} kg/year)`,
    `Solar Resource Source: ${ctx.solarStatus || 'Climatological estimate'}`,
    monthlyBill > 0 ? `User Monthly Electricity Bill: ₹${Math.round(monthlyBill).toLocaleString('en-IN')}/month` : null
  ]
    .filter(Boolean)
    .join('\n');
}

app.use(express.json({ limit: '1mb' }));

// Serve only public frontend assets (never expose .env, server.js, or package.json)
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/pages', express.static(path.join(__dirname, 'pages')));
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'SolarVision AI',
    geminiConfigured: Boolean(getApiKey()),
    model: GEMINI_MODEL
  });
});

app.post('/api/ai/analyze', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      ok: false,
      error: 'GEMINI_API_KEY is not configured on the server. Add your Google AI Studio key in .env or Cloud Run environment variables.'
    });
  }

  const { analysis, language = 'en', userType = 'homeowner' } = req.body || {};
  if (!analysis || !Number.isFinite(Number(analysis.kwp)) || Number(analysis.roof) <= 0) {
    return res.status(400).json({
      ok: false,
      error: 'Valid rooftop solar analysis data is required.'
    });
  }

  const lang = resolveLanguage(language);
  const contextText = formatContextBlock(analysis, userType);

  const systemInstruction = [
    'You are SolarVision AI Advisor, an expert Indian rooftop solar engineer and citizen-friendly energy educator.',
    lang.instruction,
    'Keep every field VERY SHORT, simple, and easy for a non-technical citizen to scan in 10 seconds.',
    'Base every number strictly on the measured rooftop data provided. Never invent unmeasured roof dimensions.',
    'Give practical advice relevant to India (e.g., PM Surya Ghar Muft Bijli Yojana subsidy for residential/society rooftops, DISCOM net metering, shading clearance, maintenance).'
  ].join(' ');

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: `Analyze this rooftop solar assessment and provide short, clear guidance:\n\n${contextText}`,
      generation_config: { temperature: 0.35, max_output_tokens: 550 },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: {
              type: 'string',
              description: '1 crisp sentence (max 15 words) summarizing the rooftop solar potential.'
            },
            summary: {
              type: 'string',
              description: 'Max 2 short, simple sentences explaining system size, savings, and payback.'
            },
            environmentalImpact: {
              type: 'string',
              description: '1 to 2 short sentences explaining CO2 savings and tree equivalent.'
            },
            recommendations: {
              type: 'array',
              description: 'Exactly 3 short, practical recommendations.',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string', description: 'Short 3-6 word title.' },
                  detail: { type: 'string', description: '1 short practical sentence (max 22 words).' },
                  priority: { type: 'string', enum: ['High', 'Medium'] }
                },
                required: ['title', 'detail', 'priority']
              }
            },
            nextSteps: {
              type: 'array',
              description: 'Exactly 3 concise action steps (max 12 words each).',
              items: { type: 'string' }
            }
          },
          required: ['headline', 'summary', 'environmentalImpact', 'recommendations', 'nextSteps']
        }
      }
    });

    const rawText = (interaction.output_text || '').trim();
    const insights = JSON.parse(rawText);
    return res.json({
      ok: true,
      model: GEMINI_MODEL,
      language: lang.code,
      interactionId: interaction.id,
      insights
    });
  } catch (err) {
    console.error('Gemini analyze error:', err);
    return res.status(502).json({
      ok: false,
      error: err?.message || 'Failed to generate analysis from Gemini API.'
    });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      ok: false,
      error: 'GEMINI_API_KEY is not configured on the server. Add your Google AI Studio key in .env or Cloud Run environment variables.'
    });
  }

  const {
    message,
    previousInteractionId = null,
    history = [],
    analysisContext = null,
    language = 'en',
    userType = 'homeowner'
  } = req.body || {};

  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  if (!trimmedMessage) {
    return res.status(400).json({ ok: false, error: 'Message cannot be empty.' });
  }

  const lang = resolveLanguage(language);
  const hasAnalysis = analysisContext && Number(analysisContext.roof) > 0;
  const contextSection = hasAnalysis
    ? `Current User Rooftop Analysis:\n${formatContextBlock(analysisContext, userType)}`
    : `User Category: ${USER_TYPE_MAP[userType] || USER_TYPE_MAP.homeowner}\nNo rooftop polygon has been analyzed yet; guide the user on how to select a roof on the map or answer general Indian rooftop solar questions.`;

  const systemInstruction = [
    'You are SolarVision AI, an Indian rooftop solar advisor.',
    lang.instruction,
    'CRITICAL STYLE RULES:',
    '- Give a SHORT, direct answer (max 70-100 words total). Focus ONLY on the main point.',
    '- Use simple everyday words that anyone can understand. Never write long essays.',
    '- Format with 1 short summary line followed by at most 3-4 short bullet points starting with "- ". Do NOT use markdown headings (# or ###).',
    '- SolarVision uses Esri satellite imagery, OpenStreetMap building footprints, NASA POWER solar data, and Google Gemini API (never claim Google Solar API).',
    '- Reference the user’s measured rooftop numbers when available, and add a 1-line note if an on-site installer check is needed.',
    contextSection
  ].join('\n\n');

  const safeHistoryText = !previousInteractionId && Array.isArray(history) && history.length
    ? 'Recent conversation:\n' +
      history
        .slice(-6)
        .filter((item) => item && typeof item.text === 'string' && item.text.trim())
        .map((item) => `${item.role === 'model' ? 'Assistant' : 'User'}: ${item.text.trim()}`)
        .join('\n') +
      `\n\nUser: ${trimmedMessage}`
    : trimmedMessage;

  try {
    const params = {
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: safeHistoryText,
      generation_config: { temperature: 0.4, max_output_tokens: 260 }
    };
    if (previousInteractionId && typeof previousInteractionId === 'string') {
      params.previous_interaction_id = previousInteractionId;
    }

    const interaction = await ai.interactions.create(params);

    return res.json({
      ok: true,
      model: GEMINI_MODEL,
      language: lang.code,
      interactionId: interaction.id,
      reply: interaction.output_text || ''
    });
  } catch (err) {
    console.error('Gemini chat error:', err);
    return res.status(502).json({
      ok: false,
      error: err?.message || 'Failed to get response from Gemini API.'
    });
  }
});

app.post('/api/ai/geocode-hints', async (req, res) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (!query) return res.status(400).json({ ok: false, queries: [] });

  const ai = getGeminiClient();
  if (!ai) return res.json({ ok: true, queries: [] });

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You normalize messy or misspelled Indian street addresses into clean OpenStreetMap search queries. Return 3 progressive fallback queries from most specific street/locality to city/town in India.',
      input: `Address typed by user: "${query}"`,
      generation_config: { temperature: 0.1, max_output_tokens: 150 },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            queries: {
              type: 'array',
              items: { type: 'string' }
            }
          },
          required: ['queries']
        }
      }
    });
    const parsed = JSON.parse((interaction.output_text || '{}').trim());
    const queries = Array.isArray(parsed.queries) ? parsed.queries.slice(0, 4) : [];
    return res.json({ ok: true, queries });
  } catch (_err) {
    return res.json({ ok: true, queries: [] });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SolarVision AI server listening on http://0.0.0.0:${PORT}`);
  console.log(`Gemini API configured: ${Boolean(getApiKey())} (model: ${GEMINI_MODEL})`);
});
