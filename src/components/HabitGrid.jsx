import React, { useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  format, isToday, startOfWeek, endOfWeek, 
  startOfMonth, endOfMonth, addWeeks, subWeeks, addMonths, subMonths, eachDayOfInterval 
} from 'date-fns';
import { Check, X, CircleSlash, Minus, Eraser, ChevronDown, ChevronRight, Pencil, ChevronLeft, ChevronRight as NavRight } from 'lucide-react';
import { motion } from 'framer-motion';
import './HabitGrid.css';

export default function HabitGrid({ onEditHabit }) {
  const { habits, categories, setHabitLog, filterText, filterCategory } = useStore();
  const [viewMode, setViewMode] = useState('week'); // 'week' or 'month'
  const [baseDate, setBaseDate] = useState(new Date());
  const [collapsedCategories, setCollapsedCategories] = useState({});

  const toggleCategory = (categoryId) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const shiftDate = (direction) => {
    if (viewMode === 'week') {
      setBaseDate(prev => direction === -1 ? subWeeks(prev, 1) : addWeeks(prev, 1));
    } else {
      setBaseDate(prev => direction === -1 ? subMonths(prev, 1) : addMonths(prev, 1));
    }
  };

  const jumpToToday = () => setBaseDate(new Date());

  // Calculate dates
  const dates = useMemo(() => {
    let start, end;
    if (viewMode === 'month') {
      start = startOfMonth(baseDate);
      end = endOfMonth(baseDate);
    } else {
      start = startOfWeek(baseDate);
      end = endOfWeek(baseDate);
    }
    const days = eachDayOfInterval({ start, end });
    return days.map((d) => ({
      dateObj: d,
      dateStr: format(d, 'yyyy-MM-dd'),
      dayName: format(d, 'iii'),
      dayNum: format(d, 'd'),
      isToday: isToday(d),
    }));
  }, [viewMode, baseDate]);

  const viewLabel = useMemo(() => {
    if (viewMode === 'month') return format(baseDate, 'MMMM yyyy');
    if (dates.length === 0) return '';
    return `${format(dates[0].dateObj, 'MMM d')} - ${format(dates[dates.length-1].dateObj, 'MMM d, yyyy')}`;
  }, [viewMode, baseDate, dates]);

  // Group habits by category
  const groupedHabits = useMemo(() => {
    const groups = {};
    const lowerFilter = filterText.toLowerCase();

    categories.forEach(c => {
      if (filterCategory === 'all' || filterCategory === c.id) {
        groups[c.id] = { ...c, habits: [] };
      }
    });

    habits.forEach(h => {
      if (groups[h.categoryId]) {
        if (!filterText || h.title.toLowerCase().includes(lowerFilter)) {
          groups[h.categoryId].habits.push(h);
        }
      }
    });
    return Object.values(groups).filter(g => g.habits.length > 0);
  }, [habits, categories, filterText, filterCategory]);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'done': return <Check size={16} strokeWidth={3} />;
      case 'failed': return <X size={16} strokeWidth={3} />;
      case 'avoided': return <CircleSlash size={16} strokeWidth={2} />;
      case 'partial': return <Minus size={16} strokeWidth={3} />;
      default: return null;
    }
  };

  return (
    <>
      <div className="view-toggles" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button className={`view-btn ${viewMode === 'week' ? 'active' : ''}`} onClick={() => setViewMode('week')}>Week</button>
          <button className={`view-btn ${viewMode === 'month' ? 'active' : ''}`} onClick={() => setViewMode('month')}>Month</button>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-primary)', padding: '0.25rem 0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button onClick={() => shiftDate(-1)} style={{ padding: '0.25rem', cursor: 'pointer', display:'flex', alignItems:'center', borderRadius:'4px' }} className="popover-btn">
            <ChevronLeft size={18} />
          </button>
          <span style={{ fontWeight: 600, fontSize: '0.875rem', minWidth: '130px', textAlign: 'center' }}>{viewLabel}</span>
          <button onClick={() => shiftDate(1)} style={{ padding: '0.25rem', cursor: 'pointer', display:'flex', alignItems:'center', borderRadius:'4px' }} className="popover-btn">
            <NavRight size={18} />
          </button>
          <button onClick={jumpToToday} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', fontWeight: 600, color: 'var(--accent-primary)', cursor: 'pointer', borderLeft: '1px solid var(--border-color)', marginLeft: '0.25rem' }}>TODAY</button>
        </div>
      </div>
      
      <div className="habit-grid-container shadow-md">
        <div className="habit-grid">
          {/* Header Row */}
          <div className="grid-header">
            <div className="habit-name-colHeader">Habit</div>
            {dates.map((d) => (
              <div key={d.dateStr} className={`date-colHeader ${d.isToday ? 'today' : ''}`}>
                <span className="day-name">{d.dayName}</span>
                <span className="day-num">{d.dayNum}</span>
              </div>
            ))}
          </div>

          {/* Categories and Habits */}
          {groupedHabits.map((category) => {
            const isCollapsed = collapsedCategories[category.id];
            return (
            <div key={category.id} className="category-group">
              <div 
                className="category-header" 
                style={{ color: category.color, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                onClick={() => toggleCategory(category.id)}
              >
                {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                {category.title}
              </div>

              {!isCollapsed && category.habits.map((habit) => (
                <div key={habit.id} className="habit-row">
                  <div className="habit-name-cell" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span>{habit.title}</span>
                      {habit.note && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{habit.note}</span>}
                    </div>
                    <button 
                      onClick={() => onEditHabit && onEditHabit(habit)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      title="Edit Habit"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                  {dates.map((d) => {
                    const status = habit.logs[d.dateStr];
                    
                    return (
                      <div key={d.dateStr} className="date-cell">
                        <div className="cell-container">
                          
                          {/* Inner Status Box */}
                          <motion.div 
                            className={`status-indicator status-${status || 'none'} ${habit.isNegative ? 'negative-logic' : ''}`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              const next = status === 'done' ? 'clear' : 'done';
                              setHabitLog(habit.id, d.dateStr, next);
                            }}
                          >
                            {getStatusIcon(status)}
                          </motion.div>

                          {/* Hover Popover Tools */}
                          <div className="hover-popover">
                            <button className="popover-btn hover-col-done" title="Done" onClick={(e) => { e.stopPropagation(); setHabitLog(habit.id, d.dateStr, 'done'); }}>
                              <Check size={16} strokeWidth={3} />
                            </button>
                            <button className="popover-btn hover-col-partial" title="Partial" onClick={(e) => { e.stopPropagation(); setHabitLog(habit.id, d.dateStr, 'partial'); }}>
                              <Minus size={16} strokeWidth={3}/>
                            </button>
                            <button className="popover-btn hover-col-failed" title="Failed" onClick={(e) => { e.stopPropagation(); setHabitLog(habit.id, d.dateStr, 'failed'); }}>
                              <X size={16} strokeWidth={3}/>
                            </button>
                            <button className="popover-btn hover-col-avoid" title="Avoid / Skip" onClick={(e) => { e.stopPropagation(); setHabitLog(habit.id, d.dateStr, 'avoided'); }}>
                              <CircleSlash size={16} />
                            </button>
                            {status && (
                              <button className="popover-btn hover-col-clear" title="Clear" onClick={(e) => { e.stopPropagation(); setHabitLog(habit.id, d.dateStr, 'clear'); }}>
                                <Eraser size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )})}
        </div>
      </div>
    </>
  );
}
