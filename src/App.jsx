import React, { useEffect, useState } from 'react';
import HabitGrid from './components/HabitGrid';
import Toolbar from './components/Toolbar';
import ManageHabitModal from './components/ManageHabitModal';
import ManageCategoryModal from './components/ManageCategoryModal';
import Dashboard from './components/Dashboard';
import Inbox from './components/Inbox';
import Diary from './components/Diary';
import DailyView from './components/DailyView';
import Vault from './components/Vault';
import SyncEngine from './components/SyncEngine';
import { loginWithGoogle, logoutUser } from './firebase';
import { LayoutGrid, BarChart2, Inbox as InboxIcon, BookOpen, CheckCircle, Lock } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [currentUser, setCurrentUser] = useState(null);
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  const handleEditHabit = (habit) => {
    setHabitToEdit(habit);
    setIsHabitModalOpen(true);
  };

  const openNewHabitModal = () => {
    setHabitToEdit(null);
    setIsHabitModalOpen(true);
  };

  const TabButton = ({ id, label, icon: Icon }) => (
    <button 
      onClick={() => setActiveTab(id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.75rem 1.25rem',
        background: activeTab === id ? 'var(--accent-primary)' : 'var(--bg-secondary)',
        color: activeTab === id ? 'white' : 'var(--text-secondary)',
        borderRadius: 'var(--radius-lg)', border: '1px solid',
        borderColor: activeTab === id ? 'var(--accent-primary)' : 'var(--border-color)',
        fontWeight: '600', transition: 'all 0.2s', flex: '1 1 auto', justifyContent: 'center'
      }}
    >
      <Icon size={18} /> {label}
    </button>
  );

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontWeight: 700, fontSize: '2rem', color: 'var(--text-primary)' }}>BeFit</h1>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          {currentUser ? (
            <button
              onClick={logoutUser}
              style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', fontWeight: '600', border: '1px solid var(--border-color)', cursor: 'pointer' }}
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={loginWithGoogle}
              style={{ padding: '0.5rem 1rem', backgroundColor: '#4285F4', color: '#fff', borderRadius: 'var(--radius-md)', fontWeight: '600', border: 'none', cursor: 'pointer' }}
            >
              Enable Cloud Sync
            </button>
          )}

          <button 
            onClick={() => {
              const current = document.documentElement.getAttribute('data-theme');
              document.documentElement.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
            }}
            style={{
              padding: '0.5rem 1rem', backgroundColor: 'var(--accent-primary)', color: '#fff',
              borderRadius: 'var(--radius-md)', fontWeight: '600', cursor: 'pointer'
            }}
          >
            Toggle Theme
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <TabButton id="inbox" label="Inbox" icon={InboxIcon} />
        <TabButton id="tracker" label="Timeline Grid" icon={LayoutGrid} />
        <TabButton id="daily" label="Daily View" icon={CheckCircle} />
        <TabButton id="dashboard" label="Analytics" icon={BarChart2} />
        <TabButton id="diary" label="Diary" icon={BookOpen} />
        <TabButton id="vault" label="Private" icon={Lock} />
      </div>

      <main style={{
        padding: activeTab === 'tracker' ? '1.5rem' : '0',
        borderRadius: 'var(--radius-xl)', minHeight: '60vh',
        background: activeTab === 'tracker' ? 'var(--bg-secondary)' : 'transparent',
        border: activeTab === 'tracker' ? '1px solid var(--border-color)' : 'none',
        boxShadow: activeTab === 'tracker' ? 'var(--shadow-md)' : 'none'
      }}>
        {activeTab === 'inbox' && <Inbox onAddCategory={() => setIsCategoryModalOpen(true)} />}
        {activeTab === 'daily' && <DailyView />}
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'diary' && <Diary />}
        {activeTab === 'vault' && <Vault onAddCategory={() => setIsCategoryModalOpen(true)} />}
        {activeTab === 'tracker' && (
          <>
            <Toolbar onAddHabit={openNewHabitModal} onAddCategory={() => setIsCategoryModalOpen(true)} />
            <HabitGrid onEditHabit={handleEditHabit} />
          </>
        )}
      </main>

      <SyncEngine onUserAuth={setCurrentUser} />
      <ManageHabitModal isOpen={isHabitModalOpen} onClose={() => setIsHabitModalOpen(false)} habitToEdit={habitToEdit} />
      <ManageCategoryModal isOpen={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} />
    </div>
  );
}

export default App;
