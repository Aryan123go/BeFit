import React from 'react';
import { useStore } from '../store/useStore';
import { Plus, Filter, FolderPlus } from 'lucide-react';

export default function Toolbar({ onAddHabit, onAddCategory }) {
  const { filterText, setFilterText, filterCategory, setFilterCategory, categories } = useStore();

  return (
    <div style={{
      display: 'flex', 
      flexWrap: 'wrap',
      gap: '1rem', 
      marginBottom: '1.5rem',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'var(--bg-secondary)',
      padding: '1rem',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-color)'
    }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flex: 1, minWidth: '250px' }}>
        <Filter size={18} color="var(--text-muted)" />
        <input 
          type="text" 
          placeholder="Filter habits..." 
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          style={{
            flex: 1,
            padding: '0.5rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)'
          }}
        />
        <select 
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          style={{
            padding: '0.5rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)'
          }}
        >
          <option value="all">All Categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button 
          onClick={onAddCategory}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            fontWeight: '500'
          }}
        >
          <FolderPlus size={16} /> Category
        </button>
        <button 
          onClick={onAddHabit}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem',
            background: 'var(--accent-primary)',
            color: 'white',
            borderRadius: 'var(--radius-md)',
            fontWeight: '600'
          }}
        >
          <Plus size={18} /> Habit
        </button>
      </div>
    </div>
  );
}
