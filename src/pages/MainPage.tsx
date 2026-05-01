import { useQuery } from '@tanstack/react-query';
import { useFilterSync } from '@/hooks/useFilterSync';
import MatchCard from '@/features/matches/components/MatchCard';
import { Loader2 } from 'lucide-react';
import { useFilterStore } from '@/stores/filters';

export default function MainPage() {
  const filters = useFilterSync();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['matches', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.league !== 'ALL') params.set('league', filters.league);
      if (filters.status !== 'LIVE') params.set('status', filters.status);
      if (filters.date) params.set('date', filters.date);

      const res = await fetch(`http://api/matches`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap gap-3 mb-6">
        <select 
          value={filters.league} 
          onChange={(e) => useFilterStore.getState().setFilters({ league: e.target.value })}
          className="border rounded-md px-3 py-2 text-sm"
          aria-label="Выбор лиги"
        >
          <option value="ALL">Все лиги</option>
          <option value="АПЛ">АПЛ</option>
          <option value="Ла Лига">Ла Лига</option>
        </select>
        <select 
          value={filters.status} 
          onChange={(e) => useFilterStore.getState().setFilters({ status: e.target.value as any })}
          className="border rounded-md px-3 py-2 text-sm"
          aria-label="Статус матча"
        >
          <option value="LIVE">Live</option>
          <option value="UPCOMING">Скоро</option>
          <option value="FINISHED">Завершены</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.matches?.map((m: any) => <MatchCard key={m.id} match={m} />)}
      </div>
      {isFetching && <p className="text-center text-muted text-sm mt-4 animate-pulse">Обновление...</p>}
    </div>
  );
}