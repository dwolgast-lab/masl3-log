import { TEAM_WARNINGS, WARNING_ESCALATION } from '../config';

// Both teams' warnings side by side: what was given, when, and what a repeat costs.
export default function WarningSummary({ gameData, gameEvents, awayCSSColor, homeCSSColor, onClose }) {
    const teams = [
        ['AWAY', gameData.awayTeam || 'AWAY', awayCSSColor],
        ['HOME', gameData.homeTeam || 'HOME', homeCSSColor],
    ];

    return (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 p-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl flex flex-col max-h-[90dvh] overflow-hidden">
                <div className="p-4 flex justify-between items-center gap-2 shrink-0 bg-slate-900 text-white">
                    <h2 className="text-lg md:text-2xl font-black uppercase">Team Warnings</h2>
                    <button onClick={onClose} className="shrink-0 min-h-11 min-w-11 font-bold bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600 shadow transition active:scale-[0.97] active:brightness-95">Close</button>
                </div>
                <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-900">
                    {teams.map(([team, name, color]) => {
                        const warnings = gameEvents.filter(ev => ev.type === 'Team Warnings' && ev.team === team);
                        return (
                            <div key={team}>
                                <h3 className="text-lg font-black uppercase mb-2" style={{ color }}>{name}</h3>
                                {TEAM_WARNINGS.map(reason => {
                                    const given = warnings.filter(ev => ev.warningReason === reason);
                                    const code = WARNING_ESCALATION[reason];
                                    return (
                                        <div key={reason} className={`p-3 mb-2 rounded-lg border-2 ${given.length ? 'bg-white dark:bg-slate-800' : 'bg-transparent border-dashed opacity-60'}`} style={{ borderColor: given.length ? color : undefined }}>
                                            <div className="flex justify-between items-center gap-2">
                                                <span className="font-bold text-slate-800 dark:text-slate-100">{reason}</span>
                                                {given.length === 0 && <span className="text-sm text-slate-500 dark:text-slate-400">Not given</span>}
                                                {given.length === 1 && <span className="text-sm font-bold text-orange-700 dark:text-orange-300">Next one: {code}</span>}
                                                {given.length > 1 && <span className="text-sm font-bold text-red-600 dark:text-red-400">Escalated to {code}</span>}
                                            </div>
                                            {given.length > 0 && (
                                                <div className="text-sm text-slate-600 dark:text-slate-300 tabular-nums mt-1">
                                                    {given.map(ev => `${ev.quarter} ${ev.time}`).join(' · ')}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
