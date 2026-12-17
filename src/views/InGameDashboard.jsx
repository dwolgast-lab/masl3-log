import React from 'react';
import { ACTION_BUTTONS, LEAGUES, TEAM_WARNINGS, WARNING_SHORT } from '../config';
import { shootoutStatus } from '../utils';
import ActivePenaltiesWidget from '../components/widgets/ActivePenaltiesWidget';
import ActiveInjuriesWidget from '../components/widgets/ActiveInjuriesWidget';

export default function InGameDashboard({
    gameData, awayCSSColor, homeCSSColor, awayScore, homeScore, quarter, gameEvents,
    setModalStep, setSummaryTeam, triggerAction, activePenaltiesAway, activePenaltiesHome,
    handlePPGoalScored, handlePenaltyExpired, handleMajorPenaltyRelease, togglePeriod, isPeriodRunning, setCurrentView, isGameFinal, reopenGame, quarterOptions, shootout, openShootout,
    handleInjuryCleared, lastAddedEventId, setLastAddedEventId, startEditingEvent, deleteEvent,
    startEditingReleaseTime, isDarkMode
}) {
    const activeInjuries = gameEvents.filter(ev => ev.type === 'Injury' && !ev.clearedInjury && ev.eligibleReturnTime);
    const activeLeague = LEAGUES.find(l => l.id === gameData.league);
    const lastEvent = lastAddedEventId ? gameEvents.find(e => e.id === lastAddedEventId) : null;
    const isMASL = gameData.league === 'MASL';

    // Status Line Math
    const awayTOs = 2 - gameEvents.filter(e => e.type === 'Team Timeout' && e.team === 'AWAY').length;
    const homeTOs = 2 - gameEvents.filter(e => e.type === 'Team Timeout' && e.team === 'HOME').length;
    
    // Warning reasons given to a team, in the standard order, e.g. ['Delay', 'Encroach x2'].
    const warningLabels = (teamId) => TEAM_WARNINGS.map(reason => {
        const n = gameEvents.filter(e => e.type === 'Team Warnings' && e.team === teamId && e.warningReason === reason).length;
        return n === 0 ? null : WARNING_SHORT[reason] + (n > 1 ? ` x${n}` : '');
    }).filter(Boolean);

    const checkVR = (teamId) => {
        const vrs = gameEvents.filter(e => e.type === 'Video Review' && e.initiator === 'Coach' && e.team === teamId);
        if (vrs.length === 0) return 'Y';
        const successful = vrs.filter(e => e.result === 'Overturned/Changed').length;
        return (vrs.length === 1 && successful === 1) ? 'Y' : 'N';
    };

    // Dark Mode Theme Classes
    const themeBg = isDarkMode ? 'bg-slate-900' : 'bg-gray-100';
    const panelBg = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200';
    const headerBg = isDarkMode ? 'bg-slate-800 shadow-lg border-b border-slate-700' : 'bg-white shadow';
    const textMuted = isDarkMode ? 'text-gray-400' : 'text-gray-500';

    const formatEventDescription = (ev) => {
        let text = `${ev.team} - ${ev.type}`;
        if (ev.entity && ev.entity.name) text += ` (${ev.entity.number ? '#' + ev.entity.number + ' ' : ''}${ev.entity.name})`;
        if (ev.warningReason) text += ` [${ev.warningReason}]`;
        if (ev.penalty) text += ` [${ev.penalty.code}]`;
        if (ev.time) text += ` @ ${ev.time} ${ev.quarter}`;
        return text;
    };

    return (
        <div className={`flex flex-col h-full w-full ${themeBg} transition-colors duration-300`}>
            <header className={`flex flex-col ${headerBg} z-10 w-full min-w-0`}>
                
                {/* Fluid flex layout to maximize center space */}
                <div className="flex justify-between items-center p-2 md:p-3 w-full">
                    
                    {/* Left: League Logo (Takes only what it needs) */}
                    <div className="flex-none flex items-center justify-start pr-2">
                        {activeLeague?.logo && <img src={activeLeague.logo} alt="League" className={`w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 object-contain drop-shadow-md ${isDarkMode ? 'brightness-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''}`} />}
                    </div>
                    
                    {/* Center: Scoreboard (Steals all remaining horizontal space) */}
                    <div className="flex-1 flex justify-center items-center min-w-0">
                        <div className="flex flex-1 justify-end items-center space-x-2 min-w-0">
                            {gameData.awayLogo && <img src={gameData.awayLogo} alt="Away" className="w-6 h-6 md:w-8 md:h-8 object-contain shrink-0 drop-shadow-md hidden md:block" />}
                            {/* Swapped truncate for line-clamp-2 so names can wrap */}
                            <span className="text-sm sm:text-base md:text-lg lg:text-2xl xl:text-3xl font-black uppercase tracking-tight text-right line-clamp-2 leading-none" style={{ color: awayCSSColor, textShadow: isDarkMode ? '0px 2px 4px rgba(0,0,0,0.8)' : 'none' }}>
                                {gameData.awayTeam || 'AWAY'}
                            </span>
                        </div>

                        {/* Score Box put on a serious padding diet */}
                        <div className="shrink-0 flex flex-col items-center">
                        <div className={`shrink-0 font-mono font-black tabular-nums text-2xl sm:text-3xl md:text-4xl lg:text-5xl px-3 md:px-5 py-1 rounded-xl shadow-inner border flex items-center justify-center mx-2 md:mx-4 bg-slate-100 border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-white`}>
                            <span className="w-6 md:w-8 lg:w-10 text-right">{awayScore}</span> 
                            <span className="mx-2 md:mx-3 opacity-50">-</span> 
                            <span className="w-6 md:w-8 lg:w-10 text-left">{homeScore}</span>
                        </div>
                        {shootout.kicks.length > 0 && (() => { const so = shootoutStatus(shootout.kicks); return <span className="text-xs font-black tracking-wider text-slate-500 dark:text-slate-400 tabular-nums">SO {so.away} - {so.home}</span>; })()}
                        </div> 

                        <div className="flex flex-1 justify-start items-center space-x-2 min-w-0">
                            <span className="text-sm sm:text-base md:text-lg lg:text-2xl xl:text-3xl font-black uppercase tracking-tight text-left line-clamp-2 leading-none" style={{ color: homeCSSColor, textShadow: isDarkMode ? '0px 2px 4px rgba(0,0,0,0.8)' : 'none' }}>
                                {gameData.homeTeam || 'HOME'}
                            </span>
                            {gameData.homeLogo && <img src={gameData.homeLogo} alt="Home" className="w-6 h-6 md:w-8 md:h-8 object-contain shrink-0 drop-shadow-md hidden md:block" />}
                        </div>
                    </div>

                    {/* Right: Controls (Takes only what it needs) */}
                    <div className="flex-none flex items-center justify-end space-x-2 md:space-x-3 pl-2">
                        <div className="flex xl:hidden items-center gap-2 px-3 min-h-11 rounded-lg font-bold text-lg bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white" aria-label={`Current quarter ${quarter}, ${isPeriodRunning ? 'running' : 'paused'}`}>
                            <span className="tabular-nums">{isGameFinal ? 'FINAL' : quarter}</span>
                            <span className={`w-3 h-3 rounded-full ${isPeriodRunning ? 'bg-green-500 animate-pulse' : 'bg-slate-400 dark:bg-slate-500'}`}></span>
                        </div>
                        <div className={`rounded-lg p-1 hidden xl:flex ${isDarkMode ? 'bg-slate-700' : 'bg-gray-200'}`}>
                            {quarterOptions.map(q => (
                                <div key={q} className={`px-2 py-1 md:px-3 md:py-1.5 rounded-md font-bold transition-colors ${quarter === q ? (isDarkMode ? 'bg-white text-slate-900 shadow' : 'bg-black text-white shadow') : textMuted}`}>{q}</div>
                            ))}
                        </div>
                        <button onClick={() => setModalStep('EVENT_LOG')} className={`flex items-center min-h-11 px-3 py-2 md:px-5 md:py-2.5 font-bold text-sm md:text-lg rounded-lg shadow transition active:scale-[0.97] active:brightness-95 ${isDarkMode ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
                            Log <span className={`ml-2 px-1.5 py-0.5 md:px-2 rounded-full text-xs md:text-sm ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-800'}`}>{gameEvents.length}</span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 px-4 py-1.5 text-xs font-bold tracking-wider uppercase border-t bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900/50 dark:border-slate-700 dark:text-slate-300">
                    {[['AWAY', awayTOs], ['HOME', homeTOs]].map(([t, tos]) => (
                        <div key={t} className="flex flex-wrap justify-center gap-x-5 gap-y-0.5">
                            <span>Timeouts Left: <span className={`tabular-nums ${tos === 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>{tos}</span></span>
                            {isMASL && <span>VR Challenge: <span className={checkVR(t) === 'N' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}>{checkVR(t)}</span></span>}
                            <button onClick={() => setModalStep('WARNING_SUMMARY')} className="uppercase font-bold rounded px-1 -my-0.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 transition active:scale-[0.97]">
                                Warnings: <span className={warningLabels(t).length ? 'text-orange-700 dark:text-orange-300' : 'text-slate-900 dark:text-white'}>{warningLabels(t).join(' · ') || 'None'}</span>
                            </button>
                        </div>
                    ))}
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative">
                <div className={`w-1/2 p-4 flex flex-col border-r-4 ${panelBg} ${isDarkMode ? 'border-slate-900' : 'border-gray-800'}`}>
                    <div className="flex justify-between items-start mb-4 gap-2">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-black uppercase flex items-start space-x-2 md:space-x-3" style={{ color: awayCSSColor, textShadow: isDarkMode ? '0px 1px 3px rgba(0,0,0,0.8)' : 'none' }}>
                            {gameData.awayLogo && <img src={gameData.awayLogo} alt="Away" className="w-6 h-6 md:w-8 md:h-8 object-contain shrink-0 mt-0.5" />}
                            <span className="leading-tight line-clamp-2">{gameData.awayTeam || 'AWAY TEAM'}</span>
                        </h2>
                        <div className="flex portrait:flex-col justify-end gap-2 shrink-0">
                            <button onClick={() => setModalStep('WARNING_SUMMARY')} className="shrink-0 min-h-11 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-bold rounded shadow-sm border transition active:scale-[0.97] active:brightness-95" style={{ color: awayCSSColor, borderColor: awayCSSColor }}>Warnings{warningLabels('AWAY').length ? ` (${warningLabels('AWAY').length})` : ''}</button>
                            <button onClick={() => {setSummaryTeam('AWAY'); setModalStep('FOUL_SUMMARY');}} className="shrink-0 min-h-11 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-bold rounded shadow-sm border transition active:scale-[0.97] active:brightness-95" style={{ color: awayCSSColor, borderColor: awayCSSColor }}>Foul Summary</button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 md:gap-3 flex-1">
                        {ACTION_BUTTONS.map(btn => (
                            <button key={btn} onClick={() => triggerAction('AWAY', btn)} style={{ borderColor: awayCSSColor, color: awayCSSColor }} className={`w-full min-h-14 py-3 md:py-4 border-2 md:border-[3px] text-sm md:text-lg font-bold rounded-xl shadow-sm transition-all active:scale-[0.97] active:brightness-95 ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 hover:text-white' : 'bg-white hover:bg-gray-50'}`}>
                                {btn}
                            </button>
                        ))}
                    </div>
                </div>

                <div className={`w-1/2 p-4 flex flex-col ${panelBg}`}>
                    <div className="flex justify-between items-start mb-4 gap-2">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-black uppercase flex items-start space-x-2 md:space-x-3" style={{ color: homeCSSColor, textShadow: isDarkMode ? '0px 1px 3px rgba(0,0,0,0.8)' : 'none' }}>
                            {gameData.homeLogo && <img src={gameData.homeLogo} alt="Home" className="w-6 h-6 md:w-8 md:h-8 object-contain shrink-0 mt-0.5" />}
                            <span className="leading-tight line-clamp-2">{gameData.homeTeam || 'HOME TEAM'}</span>
                        </h2>
                        <div className="flex portrait:flex-col justify-end gap-2 shrink-0">
                            <button onClick={() => setModalStep('WARNING_SUMMARY')} className="shrink-0 min-h-11 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-bold rounded shadow-sm border transition active:scale-[0.97] active:brightness-95" style={{ color: homeCSSColor, borderColor: homeCSSColor }}>Warnings{warningLabels('HOME').length ? ` (${warningLabels('HOME').length})` : ''}</button>
                            <button onClick={() => {setSummaryTeam('HOME'); setModalStep('FOUL_SUMMARY');}} className="shrink-0 min-h-11 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-bold rounded shadow-sm border transition active:scale-[0.97] active:brightness-95" style={{ color: homeCSSColor, borderColor: homeCSSColor }}>Foul Summary</button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 md:gap-3 flex-1">
                        {ACTION_BUTTONS.map(btn => (
                            <button key={btn} onClick={() => triggerAction('HOME', btn)} style={{ borderColor: homeCSSColor, color: homeCSSColor }} className={`w-full min-h-14 py-3 md:py-4 border-2 md:border-[3px] text-sm md:text-lg font-bold rounded-xl shadow-sm transition-all active:scale-[0.97] active:brightness-95 ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 hover:text-white' : 'bg-white hover:bg-gray-50'}`}>
                                {btn}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <ActivePenaltiesWidget 
                activePenaltiesAway={activePenaltiesAway} activePenaltiesHome={activePenaltiesHome} 
                awayCSSColor={awayCSSColor} homeCSSColor={homeCSSColor} 
                handlePPGoalScored={handlePPGoalScored} handlePenaltyExpired={handlePenaltyExpired}
                handleMajorPenaltyRelease={handleMajorPenaltyRelease}
                startEditingReleaseTime={startEditingReleaseTime} isDarkMode={isDarkMode}
            />

            <ActiveInjuriesWidget activeInjuries={activeInjuries} handleInjuryCleared={handleInjuryCleared} />

            <footer className={`flex justify-between items-center p-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)] z-10 border-t-2 h-[calc(70px+env(safe-area-inset-bottom))] md:h-[calc(88px+env(safe-area-inset-bottom))] shrink-0 pb-safe gap-2 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                {shootout.active && !isGameFinal ? (
                    <button onClick={openShootout} className="shrink-0 px-4 md:px-8 h-full border-2 font-black tracking-wide rounded-lg transition active:scale-[0.97] active:brightness-95 shadow-sm text-sm md:text-base bg-purple-800 border-purple-400 text-white hover:bg-purple-700">
                        🥅 SHOOTOUT
                    </button>
                ) : isGameFinal ? (
                    <button onClick={reopenGame} className="shrink-0 px-4 md:px-8 h-full border-2 font-black tracking-wide rounded-lg transition active:scale-[0.97] active:brightness-95 shadow-sm text-sm md:text-base bg-slate-700 border-slate-400 text-white hover:bg-slate-600">
                        🏁 FINAL
                    </button>
                ) : (
                    <button onClick={togglePeriod} className={`shrink-0 px-4 md:px-8 h-full border-2 font-black tracking-wide rounded-lg transition active:scale-[0.97] active:brightness-95 shadow-sm text-sm md:text-base ${isPeriodRunning ? 'bg-red-900 border-red-500 text-red-100 hover:bg-red-800' : 'bg-green-900 border-green-500 text-green-100 hover:bg-green-800'}`}>
                        {isPeriodRunning ? `⏹ END ${quarter}` : `▶ START ${quarter}`}
                    </button>
                )}
                
                {lastEvent ? (
                    <div className="flex-1 min-w-0 flex justify-center">
                        <div className={`text-white px-3 md:px-4 py-1.5 md:py-2 rounded-xl shadow-inner flex items-center gap-2 md:gap-3 border-2 max-w-2xl w-full min-w-0 ${isDarkMode ? 'bg-slate-900 border-slate-600' : 'bg-slate-900 border-slate-700'}`}>
                            <div className="flex-1 min-w-0 hidden sm:block">
                                <div className="text-[11px] font-bold text-green-400 mb-0.5 tracking-wider uppercase">✅ Action Logged</div>
                                <div className="font-bold text-xs md:text-sm truncate">{formatEventDescription(lastEvent)}</div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                                <button onClick={() => { startEditingEvent(lastEvent); setLastAddedEventId(null); }} className="min-h-11 px-3 md:px-4 bg-blue-600 text-white text-xs md:text-sm font-bold rounded hover:bg-blue-500 transition active:scale-[0.97] active:brightness-95">Edit</button>
                                <button onClick={() => { deleteEvent(lastEvent.id); setLastAddedEventId(null); }} className="min-h-11 px-3 md:px-4 bg-red-600 text-white text-xs md:text-sm font-bold rounded hover:bg-red-500 transition active:scale-[0.97] active:brightness-95">Undo</button>
                                <button onClick={() => setLastAddedEventId(null)} className="min-h-11 min-w-11 text-gray-400 hover:text-white active:bg-slate-700 rounded transition font-bold text-sm">✕</button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1" />
                )}

                <div className="flex gap-2 md:gap-3 shrink-0 h-full">
                    {isMASL && (
                        <button onClick={() => triggerAction('SYSTEM', 'Video Review')} className="px-2 md:px-6 h-full bg-purple-700 text-white font-black text-xs md:text-base rounded-lg shadow hover:bg-purple-600 transition active:scale-[0.97] active:brightness-95 border border-purple-500">
                            <span className="hidden sm:inline">VIDEO</span> REVIEW
                        </button>
                    )}
                    <button onClick={() => setCurrentView('pregame')} className={`px-2 md:px-6 h-full font-black text-xs md:text-base rounded-lg shadow-sm border-2 transition active:scale-[0.97] active:brightness-95 ${isDarkMode ? 'bg-slate-700 text-white border-slate-600 hover:bg-slate-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'}`}>
                        ⚙️ SETUP
                    </button>
                    <button onClick={() => triggerAction('SYSTEM', 'Media Timeout')} className="px-2 md:px-6 h-full bg-orange-600 text-white font-black text-xs md:text-base rounded-lg shadow hover:bg-orange-500 transition active:scale-[0.97] active:brightness-95 border border-orange-500">
                        <span className="hidden sm:inline">MEDIA</span> TIMEOUT
                    </button>
                </div>
            </footer>
        </div>
    );
}