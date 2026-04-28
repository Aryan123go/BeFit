import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, ArrowUp, ArrowDown, LayoutGrid, CheckCircle2, Circle, Filter, Pin } from 'lucide-react';

export default function Inbox({ onAddCategory }) {
  const { todos, addTodo, updateTodo, deleteTodo, reorderTodos, toggleTodoPin, categories } = useStore();
  const [text, setText] = useState('');
  const [catId, setCatId] = useState('none');
  const [filterCatId, setFilterCatId] = useState('all');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addTodo(text, catId === 'none' ? null : catId);
    setText('');
  };

  const filteredTodos = useMemo(() => {
    const sorted = [...todos].sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
    if (filterCatId === 'all') return sorted;
    if (filterCatId === 'none') return sorted.filter(t => !t.categoryId);
    return sorted.filter(t => t.categoryId === filterCatId);
  }, [todos, filterCatId]);

  const moveTodo = (globalIndex, direction) => {
    if (filterCatId !== 'all') {
      alert("Please clear the Category filter to manually sort items.");
      return;
    }
    if (globalIndex + direction < 0 || globalIndex + direction >= todos.length) return;
    const newTodos = [...todos];
    const temp = newTodos[globalIndex];
    newTodos[globalIndex] = newTodos[globalIndex + direction];
    newTodos[globalIndex + direction] = temp;
    reorderTodos(newTodos);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
      
      <div style={{ background: 'var(--bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
        <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
          <LayoutGrid /> Inbox Dashboard
        </h2>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" value={text} onChange={(e) => setText(e.target.value)} 
            placeholder="What's on your mind?"
            style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          />
          <select 
            value={catId} 
            onChange={(e) => {
              if (e.target.value === 'new') {
                onAddCategory();
                setCatId('none');
              } else {
                setCatId(e.target.value);
              }
            }}
            style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          >
            <option value="none">No Category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            <option disabled>──────────</option>
            <option value="new">+ Create New Category</option>
          </select>
          <button type="submit" style={{ background: 'var(--accent-primary)', color: 'white', padding: '0 1rem', borderRadius: 'var(--radius-md)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-secondary)' }}>Your Tasks</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} color="var(--text-muted)" />
            <select 
              value={filterCatId} onChange={(e) => setFilterCatId(e.target.value)}
              style={{ padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="all">All Categories</option>
              <option value="none">Uncategorized</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        </div>

        {filteredTodos.map((todo) => {
          const category = categories.find(c => c.id === todo.categoryId);
          const globalIndex = todos.findIndex(t => t.id === todo.id);

          return (
            <div key={todo.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)',
              border: `1px solid ${todo.isPinned ? 'var(--accent-primary)' : 'var(--border-color)'}`, opacity: todo.completed ? 0.6 : 1
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                <button 
                  onClick={() => updateTodo(todo.id, { completed: !todo.completed })}
                  style={{ color: todo.completed ? 'var(--success)' : 'var(--text-muted)' }}
                >
                  {todo.completed ? <CheckCircle2 /> : <Circle />}
                </button>
                <div style={{ flex: 1 }}>
                  <div style={{ textDecoration: todo.completed ? 'line-through' : 'none', fontWeight: 500 }}>
                    {todo.text}
                  </div>
                  {category && (
                    <span style={{ fontSize: '0.75rem', color: category.color, fontWeight: 600 }}>
                      • {category.title}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <button disabled={filterCatId !== 'all' || globalIndex === 0} onClick={() => moveTodo(globalIndex, -1)} style={{ padding: '0.25rem', color: (filterCatId !== 'all' || globalIndex === 0) ? 'var(--border-color)' : 'var(--text-secondary)' }}>
                  <ArrowUp size={18} />
                </button>
                <button disabled={filterCatId !== 'all' || globalIndex === todos.length - 1} onClick={() => moveTodo(globalIndex, 1)} style={{ padding: '0.25rem', color: (filterCatId !== 'all' || globalIndex === todos.length - 1) ? 'var(--border-color)' : 'var(--text-secondary)' }}>
                  <ArrowDown size={18} />
                </button>
                <button onClick={() => toggleTodoPin(todo.id)} style={{ padding: '0.5rem', color: todo.isPinned ? 'var(--accent-primary)' : 'var(--text-muted)', borderRadius: 'var(--radius-sm)', border: 'none', background: 'transparent', cursor: 'pointer', transform: todo.isPinned ? 'rotate(45deg)' : 'none' }}>
                  <Pin size={16} fill={todo.isPinned ? 'var(--accent-primary)' : 'none'} />
                </button>
                <button onClick={() => deleteTodo(todo.id)} style={{ padding: '0.5rem', color: 'var(--danger)', marginLeft: '0.5rem' }}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          );
        })}
        {filteredTodos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Nothing to display here!
          </div>
        )}
      </div>

    </div>
  );
}
