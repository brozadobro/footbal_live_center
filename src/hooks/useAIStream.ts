import { useState, useEffect, useRef, useCallback } from 'react';
import { getCached, setCache } from '@/lib/cache/aiCache';

export type AIChunk = { id: string; type: 'text' | 'widget'; content: string | any };

interface UseAIStreamParams {
  matchId: string;
  prompt: string;
  enabled?: boolean;
}

export function useAIStream({ matchId, prompt, enabled = true }: UseAIStreamParams) {
  const [chunks, setChunks] = useState<AIChunk[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'complete'>('idle');
  const bufferRef = useRef('');
  const idCounter = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchStream = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setChunks([]);
    bufferRef.current = '';

    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId, prompt }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!res.body) throw new Error('No stream body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        bufferRef.current += decoder.decode(value, { stream: true });
        
        // Парсим полные JSON-объекты построчно
        const lines = bufferRef.current.split('\n');
        bufferRef.current = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            const chunk: AIChunk = {
              id: `c-${idCounter.current++}`,
              type: parsed.type === 'widget' ? 'widget' : 'text',
              content: parsed.content ?? parsed.text ?? parsed.payload ?? line
            };
            setChunks(prev => [...prev, chunk]);
          } catch {
            // Fallback: считаем неполный/битый кусок текстом
            setChunks(prev => [...prev, { id: `t-${idCounter.current++}`, type: 'text', content: line }]);
          }
        }
      }

      // Сохраняем в кэш по завершении
      const finalChunks = [...chunks];
      if (finalChunks.length > 0) {
        await setCache(`${matchId}:${prompt}`, finalChunks);
      }
      setStatus('complete');
    } catch (err: any) {
      if (err.name !== 'AbortError') setStatus('error');
    }
  }, [matchId, prompt]);

  // Эффект запуска
  useEffect(() => {
    if (!enabled || !prompt) return;
    (async () => {
      const cacheKey = `${matchId}:${prompt}`;
      const cached = await getCached(cacheKey);
      if (cached) {
        setChunks(cached.chunks);
        setStatus('complete');
      } else {
        fetchStream();
      }
    })();
    return () => abortRef.current?.abort();
  }, [matchId, prompt, enabled, fetchStream]);

  return { chunks, status, retry: fetchStream };
}