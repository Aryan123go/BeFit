import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { format, startOfWeek, endOfWeek, subWeeks, addWeeks, eachDayOfInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';

export default function DailyView() {
  const { habits, setHabitLog } = useStore();
  const [baseDate, setBaseDate] = useState(new Date());

  const shiftDate = (direction) => {
    setBaseDate(prev => direction === -1 ? subWeeks(prev, 1) : addWeeks(prev, 1));
  };
  const jumpToToday = () => setBaseDate(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(baseDate);
    const end = endOfWeek(baseDate);
    return eachDayOfInterval({ start, end });
  }, [baseDate]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Daily Progress</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button onClick={() => shiftDate(-1)} style={{ padding: '0.25rem', cursor: 'pointer' }}><ChevronLeft size={18} /></button>
          <span style={{ fontWeight: 600, fontSize: '0.875rem', minWidth: '150px', textAlign: 'center' }}>
            {format(days[0], 'MMM d')} - {format(days[6], 'MMM d, yyyy')}
          </span>
          <button onClick={() => shiftDate(1)} style={{ padding: '0.25rem', cursor: 'pointer' }}><ChevronRight size={18} /></button>
          <button onClick={jumpToToday} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', fontWeight: 600, color: 'var(--accent-primary)', cursor: 'pointer', borderLeft: '1px solid var(--border-color)', marginLeft: '0.25rem' }}>TODAY</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
        {days.map(d => {
          const dateStr = format(d, 'yyyy-MM-dd');
          
          let totalDone = 0;
          habits.forEach(h => {
             const stat = h.logs[dateStr];
             if (h.isNegative) {
               if (stat === 'avoided') totalDone++;
             } else {
               if (stat === 'done') totalDone++;
             }
          });
          const total = habits.length;
          const percentage = total === 0 ? 0 : Math.round((totalDone / total) * 100);

          const radius = 50;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = circumference - (percentage / 100) * circumference;

          return (
            <div key={dateStr} style={{ flex: '1 0 240px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              
              <div style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', padding: '1rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{format(d, 'EEEE')}</div>
                <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>{format(d, 'dd.MM.yyyy')}</div>
              </div>

              <div style={{ padding: '2rem 1rem', display: 'flex', justifyContent: 'center', position: 'relative' }}>
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r={radius} fill="transparent" stroke="var(--bg-tertiary)" strokeWidth="16" />
                  <circle 
                    cx="70" cy="70" r={radius} fill="transparent" stroke="var(--accent-primary)" strokeWidth="16"
                    strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                    transform="rotate(-90 70 70)"
                  />
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {percentage}%
                </div>
              </div>

              <div style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', padding: '0.5rem', textAlign: 'center', fontWeight: 600, fontSize: '0.875rem', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                Tasks
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', padding: '0.5rem' }}>
                {habits.map(h => {
                  const status = h.logs[dateStr];
                  let isWinning = false;
                  let isFailing = false;
                  
                  if (h.isNegative) {
                    isWinning = status === 'avoided';
                    isFailing = status === 'done';
                  } else {
                    isWinning = status === 'done';
                    isFailing = status === 'failed';
                  }

                  const handleToggle = () => {
                     if (h.isNegative) {
                        if (!status) setHabitLog(h.id, dateStr, 'done');
                        else if (status === 'done') setHabitLog(h.id, dateStr, 'avoided');
                        else setHabitLog(h.id, dateStr, 'clear');
                     } else {
                        if (!status) setHabitLog(h.id, dateStr, 'done');
                        else if (status === 'done') setHabitLog(h.id, dateStr, 'failed');
                        else setHabitLog(h.id, dateStr, 'clear');
                     }
                  };
                  
                  let bgColor = 'var(--bg-primary)';
                  let icon = null;
                  let decoration = 'none';
                  let opacity = 1;
                  let borderColor = 'var(--border-color)';

                  if (h.isNegative) {
                     if (isFailing) { bgColor = 'var(--danger)'; borderColor = 'var(--danger)'; icon = <Check size={14} color="white" strokeWidth={4} />; decoration = 'line-through'; opacity = 0.6; }
                     else if (isWinning) { bgColor = 'var(--success)'; borderColor = 'var(--success)'; icon = <X size={14} color="white" strokeWidth={4} />; decoration = 'line-through'; opacity = 0.6; }
                  } else {
                     if (isWinning) { bgColor = 'var(--accent-primary)'; borderColor = 'var(--accent-primary)'; icon = <Check size={14} color="white" strokeWidth={4} />; decoration = 'line-through'; opacity = 0.6; }
                     else if (isFailing) { bgColor = 'var(--danger)'; borderColor = 'var(--danger)'; icon = <X size={14} color="white" strokeWidth={4} />; decoration = 'line-through'; opacity = 0.6; }
                  }

                  return (
                    <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingRight: '0.5rem' }}>
                        <span style={{ fontSize: '0.875rem', textDecoration: decoration, opacity: opacity }}>
                          {h.title}
                        </span>
                        {h.note && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{h.note}</span>
                        )}
                      </div>
                      <button 
                        onClick={handleToggle}
                        style={{ flexShrink: 0, width: '24px', height: '24px', border: `2px solid ${borderColor}`, borderRadius: '6px', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
                      >
                         {icon}
                      </button>
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
