import anthropic from '../../../src/lib/claude';
import genAI from '../../../src/lib/gemini';

// Gemini models tried in order if one hits quota
// Models verified via ListModels API on 2026-03-02
const GEMINI_FALLBACK_CHAIN = [
  'gemini-2.5-flash',       // newest stable, best quality, free tier
  'gemini-2.0-flash',       // fast, free tier
  'gemini-2.0-flash-lite',  // lightest, highest quota
  'gemini-2.5-pro',         // most capable, free tier (lower quota)
];

function isQuotaError(err) {
  const msg = err?.message || '';
  return msg.includes('429') || msg.includes('quota') || msg.includes('Too Many Requests') || msg.includes('RESOURCE_EXHAUSTED');
}

function isNotFoundError(err) {
  const msg = err?.message || '';
  return msg.includes('404') || msg.includes('not found') || msg.includes('not supported');
}

function friendlyError(err, triedModels = []) {
  const msg = err?.message || '';
  if (isQuotaError(err)) {
    const tried = triedModels.length > 0 ? ` Tried: ${triedModels.join(', ')}.` : '';
    return `All Gemini free-tier models are currently rate-limited.${tried} Try again in a few minutes, or switch to a Claude model (requires Anthropic credits).`;
  }
  if (msg.includes('401') || msg.includes('API_KEY') || msg.includes('API key'))
    return 'Invalid API key. Check your GEMINI_API_KEY or ANTHROPIC_API_KEY in .env.local.';
  if (msg.includes('credit balance'))
    return 'Anthropic credit balance too low. Add credits at console.anthropic.com or switch to a Gemini model.';
  return msg || 'Something went wrong. Please try again.';
}

async function streamGemini(modelName, systemPrompt, messages) {
  const geminiModel = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt || '',
  });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  const lastMessage = messages[messages.length - 1];

  const chat = geminiModel.startChat({ history });
  const result = await chat.sendMessageStream(lastMessage.content);

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) controller.enqueue(new TextEncoder().encode(text));
      }
      controller.close();
    },
  });
}

export async function POST(req) {
  try {
    const { messages, systemPrompt, provider = 'gemini', model } = await req.json();

    if (!messages || !messages.length) {
      return Response.json({ error: 'messages array is required' }, { status: 400 });
    }

    // ── Gemini with automatic fallback ────────────────────────────────────────
    if (provider === 'gemini') {
      // Build the model chain: requested model first, then fallbacks
      const requestedModel = model || GEMINI_FALLBACK_CHAIN[0];
      const chain = [requestedModel, ...GEMINI_FALLBACK_CHAIN.filter((m) => m !== requestedModel)];

      let lastErr = null;
      const triedModels = [];

      for (const modelName of chain) {
        try {
          console.log(`[generate] Trying Gemini model: ${modelName}`);
          const stream = await streamGemini(modelName, systemPrompt, messages);
          return new Response(stream, {
            headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' },
          });
        } catch (err) {
          triedModels.push(modelName);
          lastErr = err;
          if (isQuotaError(err) || isNotFoundError(err)) {
            console.warn(`[generate] ${modelName} failed (${err.message?.slice(0, 80)}), trying next...`);
            continue; // try next model
          }
          throw err; // non-quota error → don't retry
        }
      }

      // All models exhausted
      return Response.json({ error: friendlyError(lastErr, triedModels) }, { status: 429 });
    }

    // ── Anthropic (Claude) ───────────────────────────────────────────────────
    if (provider === 'anthropic') {
      const modelName = model || 'claude-3-5-sonnet-latest';
      const stream = await anthropic.messages.stream({
        model: modelName,
        max_tokens: 8192,
        system: systemPrompt || '',
        messages,
      });

      const readableStream = new ReadableStream({
        async start(controller) {
          for await (const chunk of stream) {
            if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
              controller.enqueue(new TextEncoder().encode(chunk.delta.text));
            }
          }
          controller.close();
        },
      });

      return new Response(readableStream, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' },
      });
    }

    return Response.json({ error: `Unknown provider: ${provider}` }, { status: 400 });

  } catch (err) {
    console.error('[/api/generate] Error:', err);
    return Response.json({ error: friendlyError(err) }, { status: 500 });
  }
}
