// Switching to Gemini is easy — only this file changes.
// To switch back to Anthropic, replace this file with the Anthropic client.

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default genAI;
