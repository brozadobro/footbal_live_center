import { create } from 'zustand';

export type MatchStatus = 'LIVE' | 'UPCOMING' | 'FINISHED' | 'ALL';
export type LeagueFilter = string | 'ALL';

export interface FilterState {
  league: LeagueFilter;
  status: MatchStatus;
  date: string | null; // ISO или null (сегодня/все)
  setFilters: (next: Partial<Pick<FilterState, 'league' | 'status' | 'date'>>) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>()((set) => ({
  league: 'ALL',
  status: 'LIVE',
  date: null,
  setFilters: (next) => set((state) => ({ ...state, ...next })),
  resetFilters: () => set({ league: 'ALL', status: 'LIVE', date: null }),
}));