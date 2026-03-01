import { buildSystemPrompt, buildUserPrompt } from './prompts';

export { buildUserPrompt };

/**
 * Generate or modify a webpage by streaming from the API.
 * @param {Array}  messages  - Full conversation history [{role, content}]
 * @param {string} provider  - 'gemini' | 'anthropic'
 * @param {string} model     - specific model name
 * @param {(html: string) => void} onChunk - called with accumulated HTML on each chunk
 */
export async function generateWebsite(messages, provider = 'gemini', model, onChunk) {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemPrompt: buildSystemPrompt(),
      messages,
      provider,
      model,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `Request failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    fullText += chunk;
    onChunk?.(fullText);
  }

  return fullText;
}
