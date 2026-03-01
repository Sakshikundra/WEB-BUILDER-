/**
 * Central model config — update this file to add/remove/change models.
 * To add a new model: add an entry to MODELS array.
 * provider: 'gemini' | 'anthropic'
 * model: exact API model name
 * tag: 'Free' | 'Paid' | label shown in UI
 */
export const MODELS = [
  {
    value: 'gemini::gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    tag: 'Free',
  },
  {
    value: 'gemini::gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    provider: 'gemini',
    model: 'gemini-2.5-pro',
    tag: 'Free',
  },
  {
    value: 'gemini::gemini-2.0-flash',
    label: 'Gemini 2.0 Flash',
    provider: 'gemini',
    model: 'gemini-2.0-flash',
    tag: 'Free',
  },
  {
    value: 'gemini::gemini-2.0-flash-lite',
    label: 'Gemini 2.0 Flash Lite',
    provider: 'gemini',
    model: 'gemini-2.0-flash-lite',
    tag: 'Free',
  },
  {
    value: 'anthropic::claude-3-5-sonnet-latest',
    label: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-latest',
    tag: 'Paid',
  },
  {
    value: 'anthropic::claude-3-5-haiku-latest',
    label: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    model: 'claude-3-5-haiku-latest',
    tag: 'Paid',
  },
];

export const DEFAULT_MODEL = 'gemini::gemini-2.5-flash';

/** Get provider + model string from a model value key */
export function parseModel(value) {
  const found = MODELS.find((m) => m.value === value);
  if (found) return { provider: found.provider, model: found.model };
  // fallback: parse from 'provider::model' format
  const [provider, model] = value.split('::');
  return { provider: provider || 'gemini', model: model || 'gemini-2.0-flash' };
}
