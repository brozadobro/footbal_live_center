import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFilterStore, type LeagueFilter, type MatchStatus } from '@/stores/filters';

export function useFilterSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const league = useFilterStore((s) => s.league);
  const status = useFilterStore((s) => s.status);
  const date = useFilterStore((s) => s.date);
  const setFilters = useFilterStore((s) => s.setFilters);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const urlLeague = searchParams.get('league') as LeagueFilter | null;
    const urlStatus = searchParams.get('status') as MatchStatus | null;
    const urlDate = searchParams.get('date');

    if (urlLeague || urlStatus || urlDate) {
      setFilters({
        league: urlLeague ?? 'ALL',
        status: urlStatus ?? 'LIVE',
        date: urlDate,
      });
    }
  }, []);

  useEffect(() => {
    if (!isInitialized.current) return;

    const params = new URLSearchParams();
    if (league !== 'ALL') params.set('league', league);
    if (status !== 'LIVE') params.set('status', status);
    if (date) params.set('date', date);

    // Избегаем бесконечного цикла: обновляем только если строка запроса изменилась
    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [league, status, date]);

  return { league, status, date };
}