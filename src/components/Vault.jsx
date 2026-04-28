import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import CryptoJS from 'crypto-js';
import { Lock, Unlock, Plus, ChevronDown, ChevronRight, Filter, Trash2, List, Pin } from 'lucide-react';
import { auth } from '../firebase';

export default function Vault({ onAddCategory }) {
  const { vaultPasscodeHash, setVaultPasscodeHash, encryptedVaultNotes, setEncryptedVaultNotes, categories } = useStore();
  
  const [pinInput, setPinInput] = useState('');
  const [unlockedPin, setUnlockedPin] = useState(null); 
  const [isSettingNewPin, setIsSettingNewPin] = useState(!vaultPasscodeHash);
  const [isWiping, setIsWiping] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [notes, setNotes] = useState([]);
  const [filterCatId, setFilterCatId] = useState('all');

  // Load from Encrypted String
  const decryptAndLoad = (pin) => {
    if (!encryptedVaultNotes) {
      setNotes([]);
      return true;
    }
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedVaultNotes, pin);
      const decryptedStr = bytes.toString(CryptoJS.enc.Utf8);
      if (decryptedStr) {
        setNotes(JSON.parse(decryptedStr));
        return true;
      }
    } catch (e) {
      // Failed decryption
    }
    return false;
  };

  const handleAuth = (e) => {
    e.preventDefault();
    const hash = CryptoJS.SHA256(pinInput).toString();
    
    if (isSettingNewPin) {
      if (pinInput.length < 4) {
        setErrorMsg('PIN must be at least 4 chars.');
        return;
      }
      setVaultPasscodeHash(hash);
      setUnlockedPin(pinInput);
      setIsSettingNewPin(false);
      setNotes([]);
      setEncryptedVaultNotes(CryptoJS.AES.encrypt(JSON.stringify([]), pinInput).toString());
    } else {
      if (hash === vaultPasscodeHash) {
        if (decryptAndLoad(pinInput)) {
           setUnlockedPin(pinInput);
           setErrorMsg('');
        } else {
           setErrorMsg('Critical Error: Unknown cipher block (Did you tamper with storage?).');
        }
      } else {
        setErrorMsg('Incorrect PIN.');
      }
    }
    setPinInput('');
  };

  const saveToVault = (updatedNotes) => {
    setNotes(updatedNotes);
    if (unlockedPin) {
      setEncryptedVaultNotes(CryptoJS.AES.encrypt(JSON.stringify(updatedNotes), unlockedPin).toString());
    }
  };

  const addTopic = () => {
    const newTopic = { id: Date.now().toString(), title: 'New Secret Topic', content: '', categoryId: filterCatId === 'all' ? 'none' : filterCatId, isCollapsed: false };
    saveToVault([newTopic, ...notes]);
  };

  const updateTopic = (id, updates) => {
    saveToVault(notes.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const deleteTopic = (id) => {
    if (window.confirm('Delete this private topic forever?')) {
      saveToVault(notes.filter(n => n.id !== id));
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Enter') {
      const textarea = e.target;
      const val = textarea.value;
      const cursorEnd = textarea.selectionStart;
      const prevChar = val.charAt(cursorEnd - 1);
      
      if (prevChar === ':') {
        e.preventDefault();
        const lines = val.substring(0, cursorEnd).split('\n');
        const currIndent = lines[lines.length - 1].match(/^\s*/)?.[0] || '';
        textarea.setRangeText('\n' + currIndent + '  ', cursorEnd, cursorEnd, 'end');
        
        // Force state update through onChange pattern
        updateTopic(notes[index].id, { content: textarea.value });
      }
    }
  };

  const insertBullet = (index) => {
    const topic = notes[index];
    const insert = topic.content.length > 0 && !topic.content.endsWith('\n') ? '\n- ' : '- ';
    updateTopic(notes[index].id, { content: topic.content + insert });
  };

  const filteredNotes = useMemo(() => {
    let result = notes;
    if (filterCatId !== 'all') {
      if (filterCatId === 'none') result = notes.filter(n => !n.categoryId || n.categoryId === 'none');
      else result = notes.filter(n => n.categoryId === filterCatId);
    }
    return result.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
  }, [notes, filterCatId]);

  if (!unlockedPin) {
    return (
      <div style={{ maxWidth: '400px', margin: '4rem auto', textAlign: 'center', background: 'var(--bg-primary)', padding: '2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)' }}>
        <Lock size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
        <h2 style={{ marginBottom: '0.5rem' }}>{isSettingNewPin ? 'Secure Your Vault' : 'Encrypted Vault'}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
          {isSettingNewPin ? 'Create a secure PIN to lock your private notes. Uses AES-256 Crypto.' : 'Enter your PIN to decipher your private notes over AES.'}
        </p>
        
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input 
            type="password" value={pinInput} onChange={e => setPinInput(e.target.value)} 
            placeholder="Enter PIN..." required autoFocus
            style={{ padding: '0.75rem', fontSize: '1.25rem', textAlign: 'center', letterSpacing: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          />
          {errorMsg && <div style={{ color: 'var(--danger)', fontSize: '0.875rem', fontWeight: 600 }}>{errorMsg}</div>}
          <button type="submit" style={{ padding: '0.75rem', background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', border: 'none' }}>
            {isSettingNewPin ? 'Set Passcode' : 'Unlock'}
          </button>

          {!isSettingNewPin && (
            <button type="button" onClick={() => setIsWiping(!isWiping)} style={{ marginTop: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.875rem', textDecoration: 'underline' }}>
              Forgot PIN?
            </button>
          )}

          {isWiping && !isSettingNewPin && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)' }}>
               <p style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                 Because AES-256 cannot be cracked without your precise PIN, the only way to regain access is to completely factory reset your Vault.
               </p>
               <button 
                 type="button"
                 onClick={() => {
                   if (!auth.currentUser) return setErrorMsg("You must click 'Enable Cloud Sync' in the top right to verify your Google identity before resetting.");
                   if (window.confirm("CRITICAL WARNING: This completely shreds your current encrypted Vault notes permanently. Are you absolutely sure?")) {
                     setNotes([]); // Force memory cache scrub!
                     setVaultPasscodeHash(null);
                     setEncryptedVaultNotes(null);
                     setIsSettingNewPin(true);
                     setIsWiping(false);
                     setErrorMsg('');
                   }
                 }}
                 style={{ width: '100%', padding: '0.5rem', background: 'var(--danger)', color: 'white', borderRadius: 'var(--radius-md)', fontWeight: 600, cursor: 'pointer', border: 'none' }}
               >
                 Verify Email & Factory Reset Vault
               </button>
            </div>
          )}
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '1rem 1.5rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.25rem', color: 'var(--accent-primary)' }}>
          <Unlock /> Decrypted Private Vault
        </h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={() => setUnlockedPin(null)} style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', background: 'transparent', border: 'none' }}>
            <Lock size={14}/> Lock Vault
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} color="var(--text-muted)" />
          <select 
            value={filterCatId} onChange={e => setFilterCatId(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          >
            <option value="all">All Categories</option>
            <option value="none">Uncategorized</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <button 
            onClick={onAddCategory} 
            style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}
          >
            + Create Mode
          </button>
        </div>

        <button onClick={addTopic} style={{ padding: '0.5rem 1rem', background: 'var(--accent-primary)', color: 'white', borderRadius: 'var(--radius-md)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', border: 'none' }}>
          <Plus size={18} /> New Hierarchical Topic
        </button>
      </div>

      {/* Topics Render */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredNotes.map((note, index) => {
          const cat = categories.find(c => c.id === note.categoryId);
          
          return (
            <div key={note.id} style={{ background: 'var(--bg-primary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden', transition: 'all 0.2s' }}>
              
              {/* Topic Header */}
              <div 
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-secondary)', cursor: 'pointer', borderBottom: note.isCollapsed ? 'none' : '1px solid var(--border-color)' }}
              >
                <div onClick={() => updateTopic(note.id, { isCollapsed: !note.isCollapsed })} style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                  {note.isCollapsed ? <ChevronRight size={20}/> : <ChevronDown size={20}/>}
                </div>
                
                <input 
                  type="text" value={note.title} onChange={e => updateTopic(note.id, { title: e.target.value })}
                  onClick={e => e.stopPropagation()}
                  style={{ flex: 1, fontSize: '1.1rem', fontWeight: 600, background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none' }}
                />

                {cat && <span style={{ fontSize: '0.75rem', fontWeight: 700, color: cat.color, textTransform: 'uppercase' }}>{cat.title}</span>}

                <select 
                  value={note.categoryId || 'none'} onClick={e => e.stopPropagation()} 
                  onChange={e => {
                    if (e.target.value === 'new') {
                       onAddCategory();
                       updateTopic(note.id, { categoryId: 'none' });
                    } else {
                       updateTopic(note.id, { categoryId: e.target.value === 'none' ? null : e.target.value });
                    }
                  }}
                  style={{ padding: '0.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-muted)', fontSize: '0.75rem' }}
                >
                  <option value="none">-</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  <option value="new">+ New</option>
                </select>

                <button onClick={(e) => { e.stopPropagation(); updateTopic(note.id, { isPinned: !note.isPinned }); }} style={{ color: note.isPinned ? 'var(--accent-primary)' : 'var(--text-muted)', cursor: 'pointer', background: 'transparent', border: 'none', transform: note.isPinned ? 'rotate(45deg)' : 'none' }}>
                  <Pin size={18} fill={note.isPinned ? 'var(--accent-primary)' : 'none'} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); deleteTopic(note.id); }} style={{ color: 'var(--danger)', opacity: 0.7, cursor: 'pointer', background: 'transparent', border: 'none' }}>
                  <Trash2 size={18}/>
                </button>
              </div>

              {/* Collapsible Content */}
              {!note.isCollapsed && (
                <div style={{ padding: '1rem', background: 'var(--bg-primary)' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <button 
                      onClick={() => insertBullet(index)} 
                      style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', border: '1px solid var(--border-color)', cursor: 'pointer' }}
                    >
                      <List size={12}/> Append Bullet
                    </button>
                  </div>
                  <textarea 
                    value={note.content} 
                    onChange={e => updateTopic(note.id, { content: e.target.value })}
                    onKeyDown={e => handleKeyDown(e, index)}
                    placeholder="Enter private sub-topics or bullet points... (End a line with ':' to magically auto-indent like a Python script!)"
                    style={{
                      width: '100%', minHeight: '150px', resize: 'vertical', background: 'transparent',
                      border: 'none', color: 'var(--text-primary)', outline: 'none', lineHeight: '1.6', fontSize: '0.95rem'
                    }}
                  />
                </div>
              )}

            </div>
          )
        })}

        {filteredNotes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No topics in this Vault yet. Click "New Hierarchical Topic" to begin.
          </div>
        )}
      </div>

    </div>
  );
}
