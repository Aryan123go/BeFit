import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

export default function ManageCategoryModal({ isOpen, onClose }) {
  const { addCategory } = useStore();
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#3b82f6');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    addCategory({ id: Date.now().toString(), title, color });
    onClose();
    setTitle('');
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
          <h3 style={{ margin: 0 }}>New Category</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Category Name</label>
            <input 
              type="text" value={title} onChange={e => setTitle(e.target.value)} required 
              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Theme Color</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <input 
                type="color" value={color} onChange={e => setColor(e.target.value)} required
                style={{ width: '50px', height: '40px', padding: '0.2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', cursor: 'pointer' }}
              />
              <input 
                type="text" value={color} onChange={e => setColor(e.target.value)} 
                style={{ flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', gap: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ padding: '0.5rem 1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>Cancel</button>
            <button type="submit" style={{ padding: '0.5rem 1rem', background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-md)' }}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
