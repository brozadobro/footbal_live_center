import { AIAnalystPanel } from '@/features/ai/components/AIAnalystPanel';
import { MatchType } from '@/types/match';

export default function LiveMatchesPage({ match }: { match: MatchType }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">{match.home} vs {match.away}</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-semibold mb-2">Статистика</h2>
          <div>{match.score.home} - {match.score.away}</div>
          <div>{match.minute }</div>
        </div>
        <AIAnalystPanel matchId={match.id} defaultPrompt={`Проанализируй матч ${match.home} vs ${match.away}. Какие тактические паттерны заметны?`} />
      </div>
    </div>
  );
}