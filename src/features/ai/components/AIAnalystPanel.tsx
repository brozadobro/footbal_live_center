import { useState, Suspense, use } from 'react';
import { useAIStream } from '@/hooks/useAIStream';
import { DynamicWidget } from './WidgetRegistry';
import { Loader2, RefreshCw, X, AlertTriangle } from 'lucide-react';

function StreamContent({ matchId, prompt }: { matchId: string; prompt: string }) {
  const { chunks, status, retry } = useAIStream({ matchId, prompt });

  return (
    <div className="space-y-3">
      {chunks.map((chunk) => (
        chunk.type === 'text' ? (
          <p key={chunk.id} className="text-sm leading-relaxed whitespace-pre-wrap animate-fade-in">
            {chunk.content}
          </p>
        ) : (
          <DynamicWidget key={chunk.id} type={chunk.content.widgetType || 'fallback'} payload={chunk.content.payload || chunk.content} />
        )
      ))}
      {status === 'loading' && (
        <div className="flex items-center gap-2 text-muted text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Генерация ответа...
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertTriangle className="h-4 w-4" /> Ошибка генерации
          <button onClick={retry} className="ml-auto text-xs underline">Повторить</button>
        </div>
      )}
    </div>
  );
}

export function AIAnalystPanel({ matchId, defaulPrompt }: { matchId: string; defaulPrompt: string }) {
  const [prompt, setPrompt] = useState(defaulPrompt);
  const [isRunning, setIsRunning] = useState(false);

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm flex items-center gap-2">🤖 AI-аналитик</h3>
        {isRunning && (
          <button onClick={() => setIsRunning(false)} className="text-xs text-muted hover:text-red-500 transition flex items-center gap-1">
            <X className="h-3 w-3" /> Стоп
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 p-2 text-sm border rounded-md focus:ring-2 focus:ring-primary/30 outline-none"
          placeholder="Задайте вопрос тактике..."
          disabled={isRunning}
        />
        <button
          onClick={() => setIsRunning(true)}
          disabled={isRunning || !prompt}
          className="px-3 py-2 bg-primary text-white text-sm rounded-md disabled:opacity-50 hover:bg-primary/90 transition"
        >
          {isRunning ? '...' : 'Запуск'}
        </button>
      </div>

      <div className="min-h-[120px] bg-slate-50 rounded-md p-3 border overflow-y-auto">
        {isRunning ? (
          <Suspense fallback={<p className="text-muted text-sm animate-pulse">Инициализация потока...</p>}>
            <StreamContent matchId={matchId} prompt={prompt} />
          </Suspense>
        ) : (
          <p className="text-muted text-sm italic">Нажмите "Запуск" для анализа матча</p>
        )}
      </div>
    </div>
  );
}