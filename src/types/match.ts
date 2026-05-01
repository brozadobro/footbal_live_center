export type MatchType = {
  id: string;
  home: string;
  away: string;
  score: { home: number; away: number };
  minute: number;
  status: 'LIVE' | 'UPCOMING' | 'FINISHED';
  league: string;
};