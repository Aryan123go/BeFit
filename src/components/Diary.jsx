import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { format, subDays, addDays, isToday, startOfMonth, endOfMonth, eachDayOfInterval, subMonths, addMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, BookOpen, Type, Square, GripVertical, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import { Reorder } from 'framer-motion';

export default function Diary() {
  const { diaryLogs, updateDiaryLog } = useStore();
  const [baseDate, setBaseDate] = useState(new Date());
  
  // Calendar Popover State
  const [showCalendar, setShowCalendar] = useState(false);
  const [calMonth, setCalMonth] = useState(startOfMonth(baseDate));

  const shiftDate = (direction) => setBaseDate(prev => direction === -1 ? subDays(prev, 1) : addDays(prev, 1));
  const jumpToToday = () => { setBaseDate(new Date()); setCalMonth(startOfMonth(new Date())); };

  const dateStr = format(baseDate, 'yyyy-MM-dd');
  const label = format(baseDate, 'EEEE, MMMM d, yyyy');

  // Load and Migrate Legacy String data to Array Blocks seamlessly
  const blocks = (() => {
    const raw = diaryLogs[dateStr];
    if (!raw) return [];
    if (typeof raw === 'string') return [{ id: 'migrated-' + Date.now().toString(), type: 'text', content: raw }];
    return raw;
  })();

  const updateBlocks = (newBlocks) => updateDiaryLog(dateStr, newBlocks);

  const addBlock = (type) => {
    const newBlock = type === 'text' 
      ? { id: Date.now().toString(), type, content: '' }
      : { id: Date.now().toString(), type, q: '', a: '' };
    updateBlocks([...blocks, newBlock]);
  };

  const editBlock = (id, updates) => {
    updateBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const deleteBlock = (id) => {
    if (window.confirm("Are you sure you want to delete this block?")) {
       updateBlocks(blocks.filter(b => b.id !== id));
    }
  };

  // Render Calendar Matrix
  const calDays = eachDayOfInterval({ start: startOfMonth(calMonth), end: endOfMonth(calMonth) });

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', position: 'relative' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.25rem' }}>
          <BookOpen /> Personal Diary
        </h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button onClick={() => shiftDate(-1)} style={{ padding: '0.25rem', cursor: 'pointer' }}><ChevronLeft size={18} /></button>
          
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => { setShowCalendar(!showCalendar); setCalMonth(startOfMonth(baseDate)); }}
              style={{ fontWeight: 600, fontSize: '0.875rem', minWidth: '240px', textAlign: 'center', display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '0.25rem', background: 'transparent', border: 'none', color: 'var(--text-primary)' }}
            >
              <CalendarIcon size={16} /> {label} {isToday(baseDate) && <span style={{ color: 'var(--accent-primary)', fontSize: '0.75rem' }}>(Today)</span>}
            </button>
            
            {/* Popover Calendar */}
            {showCalendar && (
              <div style={{ position: 'absolute', top: '120%', left: '50%', transform: 'translateX(-50%)', zIndex: 100, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-xl)', padding: '1rem', width: '280px', boxShadow: 'var(--shadow-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', fontWeight: 600 }}>
                  <button onClick={() => setCalMonth(subMonths(calMonth, 1))} style={{ padding: '0.25rem', cursor:'pointer', background: 'transparent', border: 'none' }}><ChevronLeft size={16} color="var(--text-primary)"/></button>
                  {format(calMonth, 'MMMM yyyy')}
                  <button onClick={() => setCalMonth(addMonths(calMonth, 1))} style={{ padding: '0.25rem', cursor:'pointer', background: 'transparent', border: 'none' }}><ChevronRight size={16} color="var(--text-primary)"/></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d}>{d}</div>)}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
                  {calDays.map(d => {
                    const dStr = format(d, 'yyyy-MM-dd');
                    const hasData = diaryLogs[dStr] && diaryLogs[dStr].length > 0 && diaryLogs[dStr] !== '[]';
                    const isSelected = format(baseDate, 'yyyy-MM-dd') === dStr;
                    return (
                      <button 
                        key={dStr}
                        onClick={() => { setBaseDate(d); setShowCalendar(false); }}
                        style={{
                          aspectRatio: '1', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', cursor: 'pointer',
                          background: isSelected ? 'var(--accent-primary)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--text-primary)',
                          fontWeight: hasData ? 700 : 400,
                          border: hasData && !isSelected ? '2px solid var(--accent-primary)' : 'none'
                        }}
                      >
                        {format(d, 'd')}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <button onClick={() => shiftDate(1)} style={{ padding: '0.25rem', cursor: 'pointer' }}><ChevronRight size={18} /></button>
          <button onClick={jumpToToday} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', fontWeight: 600, color: 'var(--accent-primary)', cursor: 'pointer', borderLeft: '1px solid var(--border-color)', marginLeft: '0.25rem', background: 'transparent', border: 'none' }}>TODAY</button>
        </div>
      </div>

      {/* Editor Add Toolbar */}
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button onClick={() => addBlock('text')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.875rem', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 600 }}>
          <Type size={16} /> Add Text Block
        </button>
        <button onClick={() => addBlock('flashcard')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-lg)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', fontSize: '0.875rem', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 600 }}>
          <Square size={16} /> Add Flashcard
        </button>
      </div>

      {/* Reorderable Block Editor */}
      <Reorder.Group axis="y" values={blocks} onReorder={updateBlocks} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', listStyle: 'none', padding: 0 }}>
        {blocks.map((block) => (
          <Reorder.Item key={block.id} value={block} style={{ position: 'relative', display: 'flex', gap: '0.75rem', group: 'block' }}>
            
            {/* Drag Handle */}
            <div style={{ cursor: 'grab', color: 'var(--text-muted)', paddingTop: '0.5rem' }}>
              <GripVertical size={18} />
            </div>

            <div style={{ flex: 1 }}>
              {block.type === 'text' ? (
                // Text Block
                <div style={{ position: 'relative' }}>
                  <textarea 
                    value={block.content}
                    onChange={(e) => editBlock(block.id, { content: e.target.value })}
                    placeholder="Write something here..."
                    style={{
                      width: '100%', minHeight: '80px', padding: '0.75rem', border: '1px solid transparent', 
                      borderRadius: 'var(--radius-lg)', background: 'transparent', color: 'var(--text-primary)', 
                      resize: 'vertical', fontSize: '1rem', lineHeight: '1.6', outline: 'none',
                      transition: 'background 0.2s, border 0.2s'
                    }}
                    onFocus={(e) => { e.target.style.background = 'var(--bg-primary)'; e.target.style.border = '1px solid var(--border-color)'; }}
                    onBlur={(e) => { e.target.style.background = 'transparent'; e.target.style.border = '1px solid transparent'; }}
                  />
                  <button onClick={() => deleteBlock(block.id)} style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', color: 'var(--danger)', opacity: 0.5, background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                // Flashcard Block
                <div style={{ 
                  background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-xl)', 
                  border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)', position: 'relative' 
                }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-primary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Flashcard</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>FRONT / QUESTION</div>
                      <input 
                        type="text" value={block.q} onChange={e => editBlock(block.id, { q: e.target.value })}
                        placeholder="E.g. What is React?" 
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 500 }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>BACK / ANSWER</div>
                      <textarea 
                        value={block.a} onChange={e => editBlock(block.id, { a: e.target.value })}
                        placeholder="Provide the answer or expanded details..." 
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', minHeight: '80px', resize: 'vertical' }}
                      />
                    </div>
                  </div>
                  <button onClick={() => deleteBlock(block.id)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'var(--danger)', opacity: 0.5, background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          </Reorder.Item>
        ))}
        {blocks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            Empty page. Add your first text block or flashcard!
          </div>
        )}
      </Reorder.Group>

    </div>
  );
}
