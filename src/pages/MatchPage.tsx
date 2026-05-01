import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import CompletedMatch from '@/features/matches/components/CompletedMatch';
import LiveMatchesPage from '@/features/matches/components/LiveMatch';

export default function MatchPage() {
  const { id: matchId } = useParams();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['matches', matchId], // ⚡ Реактивный ключ кэша
    queryFn: async () => {
      const res = await fetch(`http://api/matches/${matchId}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  if (isLoading) return <p className="p-6">Загрузка матча...</p>;
  if (!data?.match) return <p className="p-6">Матч не найден</p>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
    {data?.match?.status === 'LIVE' ? <LiveMatchesPage match={data?.match} /> : <CompletedMatch match={data?.match} />}
    </div>
  );
}