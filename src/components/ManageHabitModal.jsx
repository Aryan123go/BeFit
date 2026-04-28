import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

export default function ManageHabitModal({ isOpen, onClose, habitToEdit }) {
  const { categories, addHabit, updateHabit, deleteHabit } = useStore();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isNegative, setIsNegative] = useState(false);

  useEffect(() => {
    if (habitToEdit) {
      setTitle(habitToEdit.title);
      setNote(habitToEdit.note || '');
      setCategoryId(habitToEdit.categoryId);
      setIsNegative(habitToEdit.isNegative || false);
    } else {
      setTitle('');
      setNote('');
      setIsNegative(false);
      if (categories.length > 0) setCategoryId(categories[0].id);
    }
  }, [habitToEdit, isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !categoryId) return;
    
    if (habitToEdit) {
      updateHabit(habitToEdit.id, { title, note, categoryId, isNegative });
    } else {
      addHabit({ id: Date.now().toString(), title, note, categoryId, isNegative });
    }
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      deleteHabit(habitToEdit.id);
      onClose();
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: 'var(--bg-secondary)', padding: '1.5rem',
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: '400px',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>{habitToEdit ? 'Edit Habit' : 'New Habit'}</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Habit Name</label>
            <input 
              type="text" value={title} onChange={e => setTitle(e.target.value)} required 
              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Note (Optional)</label>
            <input 
              type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="E.g. Drink 1 glass per hour"
              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Category</label>
            <select 
              value={categoryId} onChange={e => setCategoryId(e.target.value)} required
              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            >
              {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" id="negHabit" checked={isNegative} onChange={e => setIsNegative(e.target.checked)} />
            <label htmlFor="negHabit" style={{ fontSize: '0.875rem' }}>Negative Habit (Lesser is Better)</label>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
            {habitToEdit ? (
              <button type="button" onClick={handleDelete} style={{ color: 'var(--danger)' }}>Delete</button>
            ) : <div></div>}
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={onClose} style={{ padding: '0.5rem 1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>Cancel</button>
              <button type="submit" style={{ padding: '0.5rem 1rem', background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-md)' }}>Save</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
