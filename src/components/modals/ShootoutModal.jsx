import { useState } from 'react';
import { shootoutStatus, readableTextOn } from '../../utils';

// Tiebreak shootout after a tied OT: record each kick (kicker, PK given?, scored/missed).
export default function ShootoutModal({ shootout, setShootout, gameData, awayRoster, homeRoster, awayCSSColor, homeCSSColor, onClose, onFinish }) {
    const [pending, setPending] = useState({ AWAY: null, HOME: null }); // selected kicker per team
    const [pk, setPk] = useState({ AWAY: false, HOME: false });
    const kicks = shootout.kicks;
    const status = shootoutStatus(kicks);
    const teams = [
        ['AWAY', gameData.awayTeam || 'AWAY', awayCSSColor, awayRoster],
        ['HOME', gameData.homeTeam || 'HOME', homeCSSColor, homeRoster],
    ];
    const winnerName = status.winner && teams.find(([t]) => t === status.winner)[1];

    // A player can't kick again until three of their team's kicks have been taken.
    const kickedRecently = (team, playerId) => kicks.filter(k => k.team === team).slice(-2).some(k => k.player.id === playerId);

    const pickKicker = (team, player) => {
        if (kickedRecently(team, player.id) && !window.confirm(`#${player.number} ${player.name} kicked within the last two kicks for this team. A player can't kick again until three kicks are taken. Use anyway?`)) return;
        setPending(p => ({ ...p, [team]: player }));
    };

    const record = (team, scored) => {
        const player = pending[team];
        setShootout(s => ({ ...s, kicks: [...s.kicks, { id: Date.now(), team, player: { id: player.id, number: player.number, name: player.name }, scored, pk: pk[team] }] }));
        setPending(p => ({ ...p, [team]: null }));
        setPk(p => ({ ...p, [team]: false }));
    };

    const undo = () => {
        if (kicks.length && window.confirm('Remove the last recorded kick?')) setShootout(s => ({ ...s, kicks: s.kicks.slice(0, -1) }));
    };

    const roundLabel = status.awayKicks <= 3 && status.homeKicks <= 3 ? 'Best of 3' : 'Sudden victory';

    return (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-6xl flex flex-col max-h-[94dvh] overflow-hidden">
                <div className="p-4 flex flex-wrap justify-between items-center gap-3 shrink-0 bg-slate-900 text-white">
                    <div>
                        <h2 className="text-xl md:text-2xl font-black uppercase">Tiebreak Shootout</h2>
                        <div className="text-sm font-bold text-blue-300">{status.winner ? `${winnerName} wins the shootout` : roundLabel}</div>
                    </div>
                    <div className="text-4xl font-mono font-black tabular-nums">{status.away} - {status.home}</div>
                    <div className="flex gap-2">
                        <button onClick={undo} disabled={!kicks.length} className="min-h-11 px-4 bg-slate-700 hover:bg-slate-600 disabled:opacity-40 rounded font-bold text-sm transition active:scale-[0.97]">Undo Last</button>
                        <button onClick={onClose} className="min-h-11 px-4 bg-slate-700 hover:bg-slate-600 rounded font-bold text-sm transition active:scale-[0.97]">Close</button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900">
                    {teams.map(([team, name, color, roster]) => {
                        const teamKicks = kicks.filter(k => k.team === team);
                        const sel = pending[team];
                        return (
                            <div key={team} className="flex flex-col gap-3 min-w-0">
                                <h3 className="text-lg font-black uppercase" style={{ color }}>{name}</h3>

                                <div className="flex flex-col gap-1">
                                    {teamKicks.length === 0 && <div className="text-sm italic text-slate-500 dark:text-slate-400">No kicks yet</div>}
                                    {teamKicks.map((k, i) => (
                                        <div key={k.id} className="flex items-center gap-2 p-2 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                            <span className="w-6 text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">{i + 1}</span>
                                            <span className="flex-1 font-bold text-slate-800 dark:text-slate-100 truncate">#{k.player.number} {k.player.name}</span>
                                            {k.pk && <span className="text-xs font-black px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100">PK</span>}
                                            <span className={`font-black ${k.scored ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{k.scored ? '✓ Scored' : '✗ Missed'}</span>
                                        </div>
                                    ))}
                                </div>

                                {!status.winner && (sel ? (
                                    <div className="p-3 rounded-lg border-2 bg-white dark:bg-slate-800" style={{ borderColor: color }}>
                                        <div className="flex justify-between items-center gap-2 mb-3">
                                            <span className="font-black text-slate-800 dark:text-slate-100">Kicker: #{sel.number} {sel.name}</span>
                                            <button onClick={() => setPending(p => ({ ...p, [team]: null }))} className="min-h-11 px-3 text-sm font-bold text-slate-500 dark:text-slate-400">Change</button>
                                        </div>
                                        <label className="flex items-center gap-3 min-h-11 mb-3 font-bold text-slate-700 dark:text-slate-200">
                                            <input type="checkbox" className="w-6 h-6" checked={pk[team]} onChange={e => setPk(p => ({ ...p, [team]: e.target.checked }))} />
                                            PK given (GK violation)
                                        </label>
                                        <div className="flex gap-2">
                                            <button onClick={() => record(team, true)} className="flex-1 min-h-14 rounded-xl font-black text-lg bg-green-600 text-white hover:bg-green-700 transition active:scale-[0.97]">✓ Scored</button>
                                            <button onClick={() => record(team, false)} className="flex-1 min-h-14 rounded-xl font-black text-lg bg-red-600 text-white hover:bg-red-700 transition active:scale-[0.97]">✗ Missed</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Next kicker</div>
                                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                            {roster.map(p => (
                                                <button key={p.id} onClick={() => pickKicker(team, p)} className={`min-h-11 px-2 text-left rounded border-2 bg-white dark:bg-slate-800 font-bold text-sm text-slate-800 dark:text-slate-100 transition active:scale-[0.97] truncate ${kickedRecently(team, p.id) ? 'opacity-40' : ''}`} style={{ borderColor: color }}>
                                                    #{p.number} {p.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>

                {status.winner && (
                    <div className="p-4 shrink-0 border-t border-slate-200 dark:border-slate-700">
                        <button onClick={onFinish} className="w-full min-h-14 rounded-xl font-black text-xl shadow transition active:scale-[0.97]"
                            style={{ backgroundColor: teams.find(([t]) => t === status.winner)[2], color: readableTextOn(teams.find(([t]) => t === status.winner)[2]) }}>
                            🏁 End Game: {winnerName} wins the shootout {Math.max(status.away, status.home)} - {Math.min(status.away, status.home)}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
