import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { FC, JSX } from 'react';
import { NavLink } from 'react-router-dom';

interface Match { id: string; home: string; away: string; score: { home: number; away: number }; minute: number; status: 'LIVE' | 'UPCOMING' | 'FINISHED'; league: string; }

interface Props {
    match: Match;
}

const MatchCard: FC<Props> = ({ match }): JSX.Element => {
    return (
        <NavLink to={`/matches/${match.id}`} className={cn("group relative overflow-hidden rounded-xl border bg-card p-4 transition-all hover:shadow-md hover:-translate-y-0.5", match.status === 'LIVE' && 'ring-2 ring-accent/20')}>
            <div className="flex items-center justify-between mb-3">
                <span className={cn("text-xs font-medium px-2 py-1 rounded-full",
                    match.status === 'LIVE' ? 'bg-red-100 text-red-700' :
                        match.status === 'FINISHED' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'
                )}>
                    {match.status === 'LIVE' ? `${match.minute}'` : format(new Date(), 'HH:mm')}
                </span>
                <span className="text-xs text-muted">{match.league}</span>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex-1 text-sm font-semibold truncate">{match.home}</div>
                <div className="mx-3 flex items-center gap-2 text-lg font-bold tabular-nums bg-slate-100 px-3 py-1 rounded-md">
                    <span>{match.score.home}</span>
                    <span className="text-muted">:</span>
                    <span>{match.score.away}</span>
                </div>
                <div className="flex-1 text-right text-sm font-semibold truncate">{match.away}</div>
            </div>
        </NavLink>
    );
};

export default MatchCard;