import { useState } from 'react';

const SCENARIOS = [
    ['pregame', 'Pregame: teams, crew & rosters'],
    ['midgame', 'Mid-game (Q2): fouls, penalties, warnings'],
    ['q3', 'Late Q3: end it to test the break timer'],
    ['q4tied', 'Q4 tied 4-4: end it to test OT & shootout'],
];

// Preview builds only: replace the current game with a fictional demo game.
export default function DemoLoader() {
    const [scenario, setScenario] = useState('midgame');

    const load = async () => {
        if (!window.confirm('Load a demo game? This replaces the current rosters, settings and game log on this device.')) return;
        const { buildDemo } = await import('../demoData');
        Object.keys(localStorage).filter(k => k.startsWith('masl-') && k !== 'masl-dark-mode').forEach(k => localStorage.removeItem(k));
        Object.entries(buildDemo(scenario)).forEach(([k, v]) => localStorage.setItem(k, v));
        window.location.reload();
    };

    return (
        <div className="w-full max-w-5xl flex flex-wrap items-center gap-3 px-3 py-2 rounded-lg border-2 border-dashed border-purple-400 bg-purple-50 dark:bg-purple-950/40">
            <span className="text-sm font-black text-purple-800 dark:text-purple-200">🧪 PREVIEW BUILD: Demo Game</span>
            <select value={scenario} onChange={e => setScenario(e.target.value)} className="min-h-11 px-2 rounded border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-800 dark:text-slate-100">
                {SCENARIOS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <button onClick={load} className="min-h-11 px-4 bg-purple-700 text-white text-sm font-bold rounded-lg shadow hover:bg-purple-600 active:scale-[0.97] transition">Load Demo Game</button>
        </div>
    );
}
