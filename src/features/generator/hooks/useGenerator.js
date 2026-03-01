'use client';

import { useState, useCallback } from 'react';
import { generateWebsite } from '../actions';

export function useGenerator() {
  const [prompt, setPrompt] = useState('');
  const [html, setHtml] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = useCallback(async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    setHtml('');

    try {
      await generateWebsite(prompt, (partialHtml) => {
        setHtml(partialHtml);
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const reset = useCallback(() => {
    setPrompt('');
    setHtml('');
    setError(null);
    setIsLoading(false);
  }, []);

  return { prompt, setPrompt, html, isLoading, error, generate, reset };
}
