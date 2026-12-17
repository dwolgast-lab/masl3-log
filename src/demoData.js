// Fictional demo games for preview builds only (see vite.config.js / VITE_DEMO_DATA).
// All teams, players and staff are invented.
import { calcReleaseTime } from './utils';

const roster = (prefix, rows) => rows.map(([number, name, isGK = false, isStarter = false, isCaptain = false], i) =>
    ({ id: prefix + i + 1, number, name, isGK, isStarter, isCaptain }));

const AWAY = roster(100, [
    ['1', 'Keller, Sam', true, true], ['4', 'Ortiz, Dani', false, true], ['7', 'Brennan, Luke', false, true, true],
    ['9', 'Hale, Marcus', false, true], ['11', 'Novak, Peter', false, true], ['3', 'Doyle, Ryan'], ['8', 'Fischer, Jonah'],
    ['10', 'Ramos, Tino'], ['14', 'Walsh, Connor'], ['17', 'Adeyemi, Tobi'], ['22', 'Lindqvist, Erik'], ['30', 'Moreau, Jules', true],
]);
const HOME = roster(200, [
    ['0', 'Price, Owen', true, true], ['2', 'Castillo, Mateo', false, true], ['5', 'Burke, Aiden', false, true],
    ['6', 'Sato, Kenji', false, true, true], ['12', 'Mercer, Dylan', false, true], ['8', 'Grant, Theo'], ['13', 'Ivanov, Nikolai'],
    ['15', 'Kowalski, Adam'], ['19', 'Osei, Kwame'], ['21', 'Harlan, Wes'], ['23', 'Duarte, Rafael'], ['31', 'Lund, Viktor', true],
]);
const AWAY_BENCH = [{ id: 150, name: 'Thornton, Mike', role: 'Head Coach' }, { id: 151, name: 'Vega, Luis', role: 'Assistant Coach' }, { id: 152, name: 'Hart, Jen', role: 'Trainer' }];
const HOME_BENCH = [{ id: 250, name: 'Abbott, Craig', role: 'Head Coach' }, { id: 251, name: 'Nolan, Pete', role: 'Assistant Coach' }, { id: 252, name: 'Reyes, Ana', role: 'Trainer' }];

const GAME = {
    date: new Date().toISOString().split('T')[0], scheduledKO: '19:00', gameNumber: 'DEMO-001', venue: 'Demo Sports Arena', city: 'Anytown, USA', league: 'MASL3',
    awayTeam: 'Riverside FC', awayColor: '#047857', awayColorName: 'Green / White', awayLogo: '',
    homeTeam: 'Lakeshore United', homeColor: '#B91C1C', homeColorName: 'Red / Black', homeLogo: '',
    crewChief: 'Demo Crew Chief', referee: 'Demo Referee', assistantRef: 'Demo Assistant', fourthOfficial: 'Demo 4th Official',
};

const p = (team, number) => (team === 'AWAY' ? AWAY : HOME).find(x => x.number === number);
const BASE = { servingPlayer: null, assist: null, penalty: null, goalFlags: null, eligibleReturnTime: null, clearedInjury: false, isReleasable: false, releaseTime: null, majorReleaseTime: null, actualReleaseTime: null, clearedFromBoard: false };

// The whole game script in chronological order; each scenario stops at a step.
const SCRIPT = [
    ['period', 'Q1', 'Start', '07:02 PM'],
    ['goal', 'AWAY', 'Q1', '11:20', '9', '7'],
    ['foul', 'AWAY', 'Q1', '7'],
    ['foul', 'HOME', 'Q1', '6'],
    ['warning', 'AWAY', 'Q1', '08:45', 'Delay of Game'],
    ['foul', 'AWAY', 'Q1', '7'],
    ['goal', 'HOME', 'Q1', '04:10', '12', null],
    ['period', 'Q1', 'End', '07:21 PM'],
    ['period', 'Q2', 'Start', '07:25 PM'],
    ['foul', 'AWAY', 'Q2', '7'],
    ['foul', 'HOME', 'Q2', '5'],
    ['foul', 'AWAY', 'Q2', '7'],
    ['penalty', 'AWAY', 'Q2', '09:30', '7', 'Blue', 'B2', 'Four Fouls in a half'],
    ['timeout', 'HOME', 'Q2', '08:12'],
    ['penalty', 'HOME', 'Q2', '07:05', '2', 'Blue', 'B8', 'Reckless Tackle'],
    'midgame',
    ['goal', 'HOME', 'Q2', '05:40', '6', '2'],
    ['period', 'Q2', 'End', '07:46 PM'],
    ['period', 'Q3', 'Start', '07:58 PM'],
    ['goal', 'AWAY', 'Q3', '12:02', '11', '4'],
    ['foul', 'HOME', 'Q3', '6'],
    ['foul', 'AWAY', 'Q3', '10'],
    ['warning', 'HOME', 'Q3', '06:30', 'Encroachment'],
    ['foul', 'HOME', 'Q3', '6'],
    'q3',
    ['period', 'Q3', 'End', '08:18 PM'],
    ['period', 'Q4', 'Start', '08:22 PM'],
    ['goal', 'HOME', 'Q4', '13:15', '12', '6'],
    ['foul', 'AWAY', 'Q4', '4'],
    ['goal', 'AWAY', 'Q4', '06:48', '9', null],
    ['goal', 'HOME', 'Q4', '02:05', '5', '12'],
    ['goal', 'AWAY', 'Q4', '00:41', '7', '9'],
    'q4tied',
];

const makeEvent = (step, id) => {
    const [kind] = step;
    if (kind === 'period') {
        const [, quarter, action, realTime] = step;
        return { id, type: 'Period Marker', quarter, action, realTime, team: 'SYSTEM', entity: `${action} ${quarter}` };
    }
    if (kind === 'goal') {
        const [, team, quarter, time, scorer, assist] = step;
        return { ...BASE, id, team, type: 'Goal / Assist', quarter, time, entity: p(team, scorer), assist: assist ? p(team, assist) : 'Unassisted', goalFlags: { pp: false, shootout: false, pk: false } };
    }
    if (kind === 'foul') {
        const [, team, quarter, number] = step;
        return { ...BASE, id, team, type: 'Log Foul', quarter, time: null, entity: p(team, number) };
    }
    if (kind === 'warning') {
        const [, team, quarter, time, reason] = step;
        return { id, team, type: 'Team Warnings', quarter, time, entity: 'Team / Bench', warningReason: reason };
    }
    if (kind === 'timeout') {
        const [, team, quarter, time] = step;
        return { id, team, type: 'Team Timeout', quarter, time, entity: 'Team' };
    }
    const [, team, quarter, time, number, color, code, desc] = step;
    return { ...BASE, id, team, type: 'Time Penalty', quarter, time, entity: p(team, number),
        penalty: { color, code, desc, blueCode: null, blueDesc: null }, isReleasable: true, releaseTime: calcReleaseTime(quarter, time, 2) };
};

// Returns the localStorage entries (masl-* keys) for a scenario.
export function buildDemo(scenario) {
    const events = [];
    if (scenario !== 'pregame') {
        let id = 1700000000000;
        for (const step of SCRIPT) {
            if (step === scenario) break;
            if (typeof step === 'string') continue;
            events.unshift(makeEvent(step, id++));
        }
    }
    // Penalties that would have expired by the stopping point are already cleared.
    const cleared = { midgame: [], q3: ['Q2'], q4tied: ['Q2'] }[scenario] || [];
    for (const ev of events) if (ev.type === 'Time Penalty' && cleared.includes(ev.quarter)) ev.clearedFromBoard = true;

    const quarter = { pregame: 'Q1', midgame: 'Q2', q3: 'Q3', q4tied: 'Q4' }[scenario];
    const state = {
        'masl-view': scenario === 'pregame' ? 'pregame' : 'ingame',
        'masl-data': GAME,
        'masl-awayRoster': AWAY, 'masl-homeRoster': HOME,
        'masl-awayBench': AWAY_BENCH, 'masl-homeBench': HOME_BENCH,
        'masl-quarter': quarter,
        'masl-period-running': scenario !== 'pregame',
        'masl-events': events,
        'masl-game-final': false,
        'masl-shootout': { active: false, kicks: [] },
    };
    return Object.fromEntries(Object.entries(state).map(([k, v]) => [k, JSON.stringify(v)]));
}
