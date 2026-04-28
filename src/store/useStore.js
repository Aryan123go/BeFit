import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';

export const useStore = create(
  persist(
    (set, get) => ({
      categories: [
        { id: '1', title: 'Health', color: '#10b981' },
        { id: '2', title: 'Work', color: '#3b82f6' },
        { id: '3', title: 'Learning', color: '#f59e0b' },
      ],
      habits: [
        { 
          id: '1', 
          title: 'Drink 2L Water', 
          categoryId: '1', 
          logs: { [format(new Date(), 'yyyy-MM-dd')]: 'completed' } 
        },
        { 
          id: '2', 
          title: 'Read 30 mins', 
          categoryId: '3', 
          logs: {} 
        },
      ],

      filterText: '',
      filterCategory: 'all',
      setFilterText: (text) => set({ filterText: text }),
      setFilterCategory: (categoryId) => set({ filterCategory: categoryId }),

      todos: [],
      diaryLogs: {},
      vaultPasscodeHash: null,
      encryptedVaultNotes: null,

      setVaultPasscodeHash: (hash) => set({ vaultPasscodeHash: hash }),
      setEncryptedVaultNotes: (encStr) => set({ encryptedVaultNotes: encStr }),

      addTodo: (text, categoryId) => set((state) => ({
        todos: [...state.todos, { id: Date.now().toString(), text, categoryId, completed: false }]
      })),

      updateTodo: (id, updates) => set((state) => ({
        todos: state.todos.map(t => t.id === id ? { ...t, ...updates } : t)
      })),

      deleteTodo: (id) => set((state) => ({
        todos: state.todos.filter(t => t.id !== id)
      })),

      toggleTodoPin: (id) => set((state) => {
        const todo = state.todos.find(t => t.id === id);
        if (!todo) return state;
        const newPinned = !todo.isPinned;
        const filtered = state.todos.filter(t => t.id !== id);
        return {
          todos: newPinned ? [{...todo, isPinned: true}, ...filtered] : [...filtered, {...todo, isPinned: false}]
        };
      }),

      reorderTodos: (newTodos) => set({ todos: newTodos }),

      updateDiaryLog: (dateStr, text) => set((state) => ({
        diaryLogs: { ...state.diaryLogs, [dateStr]: text }
      })),

      addHabit: (habit) => set((state) => ({
        habits: [...state.habits, { ...habit, logs: {} }]
      })),
      
      updateHabit: (id, updatedData) => set((state) => ({
        habits: state.habits.map(h => h.id === id ? { ...h, ...updatedData } : h)
      })),

      deleteHabit: (id) => set((state) => ({
        habits: state.habits.filter(h => h.id !== id)
      })),

      setHabitLog: (habitId, dateStr, status) => set((state) => {
        return {
          habits: state.habits.map(habit => {
            if (habit.id !== habitId) return habit;
            
            const newLogs = { ...habit.logs };
            // toggle off if they click the same status
            if (newLogs[dateStr] === status || status === 'clear') {
              delete newLogs[dateStr];
            } else {
              newLogs[dateStr] = status;
            }

            return { ...habit, logs: newLogs };
          })
        };
      }),

      addCategory: (category) => set((state) => ({
        categories: [...state.categories, category]
      })),

      updateCategory: (id, title, color) => set((state) => ({
        categories: state.categories.map(c => c.id === id ? { ...c, title, color } : c)
      })),

      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter(c => c.id !== id),
        // optionally remove or move habits inside this category, but we'll leave that mapping alone or reset them
      }))

    }),
    {
      name: 'befit-storage',
    }
  )
);
