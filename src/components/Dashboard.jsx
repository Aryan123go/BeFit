import React, { useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  subWeeks, subMonths, addWeeks, addMonths, eachDayOfInterval 
} from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Flame, CheckCircle, Target, Percent, ChevronLeft, ChevronRight as NavRight } from 'lucide-react';

export default function Dashboard() {
  const { habits, categories } = useStore();
  
  // Local Dashboard Filters
  const [timeMode, setTimeMode] = useState('week'); // week, month
  const [baseDate, setBaseDate] = useState(new Date());
  const [selCatId, setSelCatId] = useState('all');
  const [selHabitId, setSelHabitId] = useState('all');

  const shiftDate = (direction) => {
    if (timeMode === 'week') {
      setBaseDate(prev => direction === -1 ? subWeeks(prev, 1) : addWeeks(prev, 1));
    } else {
      setBaseDate(prev => direction === -1 ? subMonths(prev, 1) : addMonths(prev, 1));
    }
  };

  // Filtered Habits list
  const filteredHabits = useMemo(() => {
    return habits.filter(h => {
      if (selCatId !== 'all' && h.categoryId !== selCatId) return false;
      if (selHabitId !== 'all' && h.id !== selHabitId) return false;
      return true;
    });
  }, [habits, selCatId, selHabitId]);

  // Derived Time Ranges Arrays
  const periods = useMemo(() => {
    let currStart, currEnd, prevStart, prevEnd;
    if (timeMode === 'week') {
      currStart = startOfWeek(baseDate);
      currEnd = endOfWeek(baseDate);
      prevStart = startOfWeek(subWeeks(baseDate, 1));
      prevEnd = endOfWeek(subWeeks(baseDate, 1));
    } else {
      currStart = startOfMonth(baseDate);
      currEnd = endOfMonth(baseDate);
      prevStart = startOfMonth(subMonths(baseDate, 1));
      prevEnd = endOfMonth(subMonths(baseDate, 1));
    }

    return {
      currentDays: eachDayOfInterval({ start: currStart, end: currEnd }),
      previousDays: eachDayOfInterval({ start: prevStart, end: prevEnd }),
      label: timeMode === 'week' 
        ? `${format(currStart, 'MMM d')} - ${format(currEnd, 'MMM d, yyyy')}` 
        : format(currStart, 'MMMM yyyy')
    };
  }, [timeMode, baseDate]);

  // 1. Calculate Multi-Bar Comparative Data & KPIs
  const analytics = useMemo(() => {
    let totalDone = 0;
    let totalAvoided = 0;
    let totalFailed = 0;
    const totalPossible = filteredHabits.length * periods.currentDays.length;

    const chartData = periods.currentDays.map((d, index) => {
      const currentStr = format(d, 'yyyy-MM-dd');
      // If index exceeds previous days (e.g. comparing 31 day month to 28 day month), skip prev
      const prevD = periods.previousDays[index];
      const prevStr = prevD ? format(prevD, 'yyyy-MM-dd') : null;
      
      let curCount = 0;
      let prevCount = 0;
      
      filteredHabits.forEach(h => {
        // Current Period KPIs
        const curStatus = h.logs[currentStr];
        if (curStatus === 'done') { curCount++; totalDone++; }
        if (curStatus === 'avoided') { totalAvoided++; }
        if (curStatus === 'failed') { totalFailed++; }

        // Previous Period
        if (prevStr && h.logs[prevStr] === 'done') prevCount++;
      });
      
      return { 
        name: format(d, timeMode === 'week' ? 'EEE' : 'd'),
        Current: curCount,
        Previous: prevCount 
      };
    });

    const completionRate = totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100);

    return { chartData, totalDone, totalAvoided, totalFailed, totalPossible, completionRate };
  }, [filteredHabits, periods, timeMode]);

  // Calculate Streak
  const topStreak = useMemo(() => {
    let best = 0;
    filteredHabits.forEach(h => {
      let currentStreak = 0;
      let d = new Date();
      if (h.logs[format(d, 'yyyy-MM-dd')] !== 'done') {
        d = subDays(d, 1);
        if (h.logs[format(d, 'yyyy-MM-dd')] !== 'done') return;
      }
      while (true) {
        if (h.logs[format(d, 'yyyy-MM-dd')] === 'done') {
          currentStreak++;
          d = subDays(d, 1);
        } else {
          break;
        }
      }
      if (currentStreak > best) best = currentStreak;
    });
    return best;
  }, [filteredHabits]);

  // Specific Category Distribution for Pie (only if `selHabitId` is all)
  const categoryData = useMemo(() => {
    const map = {};
    categories.forEach(c => {
       if (selCatId === 'all' || selCatId === c.id) {
         map[c.id] = { name: c.title, value: 0, color: c.color };
       }
    });
    filteredHabits.forEach(h => {
      if (map[h.categoryId]) map[h.categoryId].value += 1;
    });
    return Object.values(map).filter(m => m.value > 0);
  }, [filteredHabits, categories, selCatId]);

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <div style={{
      background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)',
      padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 200px'
    }}>
      <div style={{ background: color, padding: '1rem', borderRadius: 'var(--radius-lg)', color: 'white' }}>{icon}</div>
      <div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500 }}>{title}</div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{subtitle}</div>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Dynamic Filters & Time Travel Toolbar */}
      <div style={{ 
        display: 'flex', flexWrap: 'wrap', gap: '1rem', background: 'var(--bg-primary)', 
        padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)',
        alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <select value={selCatId} onChange={e => { setSelCatId(e.target.value); setSelHabitId('all'); }} style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <select value={selHabitId} onChange={e => setSelHabitId(e.target.value)} style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <option value="all">All Habits</option>
            {habits.filter(h => selCatId === 'all' || h.categoryId === selCatId).map(h => 
              <option key={h.id} value={h.id}>{h.title}</option>
            )}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <select value={timeMode} onChange={e => setTimeMode(e.target.value)} style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button onClick={() => shiftDate(-1)} style={{ padding: '0.25rem', cursor: 'pointer', display:'flex' }}><ChevronLeft size={18} /></button>
            <span style={{ fontWeight: 600, fontSize: '0.875rem', minWidth: '120px', textAlign: 'center' }}>{periods.label}</span>
            <button onClick={() => shiftDate(1)} style={{ padding: '0.25rem', cursor: 'pointer', display:'flex' }}><NavRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* KPI Stats Row (Calculated precisely against chosen Timeframe and Filter) */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <StatCard 
          title="Completion Rate" 
          value={`${analytics.completionRate}%`} 
          subtitle={`${analytics.totalDone} / ${analytics.totalPossible} logs done`} 
          icon={<Percent size={24} />} 
          color="var(--accent-primary)" 
        />
        <StatCard 
          title="Total Done" 
          value={analytics.totalDone} 
          subtitle={`Missed: ${analytics.totalFailed} | Avoided: ${analytics.totalAvoided}`} 
          icon={<CheckCircle size={24} />} 
          color="var(--success)" 
        />
        <StatCard 
          title="Filtered Tracking" 
          value={filteredHabits.length} 
          subtitle={selHabitId !== 'all' ? 'Specific Habit View' : 'Habits in selection'} 
          icon={<Target size={24} />} 
          color="#8b5cf6" 
        />
        <StatCard 
          title="Active Streak" 
          value={`${topStreak} Days`} 
          subtitle="Top consistency" 
          icon={<Flame size={24} />} 
          color="var(--warning)" 
        />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        {/* Multi-Bar Comparative Chart */}
        <div style={{
          flex: '2 1 400px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)', padding: '1.5rem'
        }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 600 }}>Period Comparison</h3>
          <div style={{ height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.chartData}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="Previous" fill="var(--bg-tertiary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Current" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Pie Chart (Hide if single habit is selected) */}
        {selHabitId === 'all' && (
          <div style={{
            flex: '1 1 300px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)', padding: '1.5rem'
          }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: 600 }}>Category Distribution</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
              {categoryData.map(c => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.color }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{c.name} ({c.value})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
