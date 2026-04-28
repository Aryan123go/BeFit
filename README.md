# 🏋️‍♂️ BeFit - Ultimate Productivity & Habit Tracker

<div align="center">
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Zustand-State-black?style=for-the-badge&logo=react" alt="Zustand" />
  <img src="https://img.shields.io/badge/Firebase-Backend-FFCA28?style=for-the-badge&logo=firebase" alt="Firebase" />
  <img src="https://img.shields.io/badge/Framer_Motion-Animations-purple?style=for-the-badge&logo=framer" alt="Framer Motion" />
</div>

<br/>

## 📖 Overview
**BeFit** is a modern, privacy-first, and highly customizable personal productivity suite. It goes beyond simple habit tracking by integrating a spreadsheet-style habit timeline, an intelligent inbox, a private encrypted vault, a personal diary, and comprehensive data analytics.

Built with performance and aesthetics in mind, BeFit features a stunning dark-mode-first glassmorphism UI, smooth micro-interactions, and robust local-first architecture with seamless cloud synchronization via Firebase.

---

## 🚀 Key Features

### 📅 Advanced Habit Grid
- **Spreadsheet-style Tracking**: View your habits in a continuous week or month timeline.
- **Multiple Statuses**: Track habits as *Done*, *Partial*, *Failed*, or *Avoided/Skipped*.
- **Negative Habits**: Track behaviors you want to reduce (lesser is better logic).
- **Categorization**: Group habits by custom colors and categories.

### 📥 Smart Inbox & Tasks
- **Quick Capture**: Rapidly add tasks to your inbox.
- **Pinning & Ordering**: Pin important tasks to the top, reorder tasks via drag-and-drop mechanics (simulated via up/down controls).
- **Category Filtering**: View tasks by specific life areas.

### 🛡️ Secure Private Vault
- **AES Encryption**: Store sensitive notes and private thoughts. All vault data is encrypted locally using `crypto-js` before being stored or synced.
- **Passcode Protection**: Requires a custom PIN to access.

### 📓 Personal Diary
- **Daily Journaling**: Write and review journal entries for any specific date.
- **Auto-save**: Never lose your thoughts with instant local persistence.

### 📊 Analytics Dashboard
- **Visual Insights**: Powered by Recharts, visualize your habit completion rates over time.
- **Progress Tracking**: Identify trends and areas for improvement.

### ☁️ Cloud Sync Engine
- **Offline First**: Works perfectly without an internet connection using Zustand Local Storage.
- **Firebase Integration**: Optionally sign in with Google to sync your data securely across multiple devices.
- **Conflict Resolution**: Smart merging of local and cloud data to prevent data loss.

---

## 🏗️ Architecture Visualization

To view the interactive 3D architecture, please open **`showcase.html`** in your browser. It provides an immersive isometric view of the application stack built purely with CSS 3D transforms.

### 🔄 Data Flow (State Management)

```mermaid
graph TD
    subgraph UI Components
        A[React Components] --> B[Zustand Hooks]
    end

    subgraph State Management
        B -->|Read/Write| C{Zustand Global Store}
        C -->|Persist Middleware| D[(Local Storage)]
    end

    subgraph Cloud Sync Engine
        C -->|Listen for Changes| E[SyncEngine]
        E -->|Push Data| F[(Firebase Firestore)]
        F -->|Pull Data on Login| E
        E -->|Merge & Update| C
    end

    subgraph Security Layer
        C -.->|Raw Notes| G[Crypto-js]
        G -.->|Encrypted String| C
    end
```

---

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | Core UI Library and component rendering |
| **Vite 8** | Ultra-fast build tool and development server |
| **Zustand** | Global state management (lighter and faster than Redux) |
| **Firebase** | Authentication (Google OAuth) and Cloud Database (Firestore) |
| **Framer Motion** | Complex UI animations and micro-interactions |
| **Lucide React** | Beautiful, consistent iconography |
| **Crypto-js** | AES encryption for the Private Vault |
| **Date-fns** | Lightweight date manipulation and formatting |
| **Recharts** | SVG-based data visualization for the Dashboard |

---

## 📂 Project Structure

```mermaid
classDiagram
    class src {
        +App.jsx
        +main.jsx
        +firebase.js
    }
    class components {
        +HabitGrid.jsx
        +Inbox.jsx
        +Vault.jsx
        +Diary.jsx
        +Dashboard.jsx
        +SyncEngine.jsx
    }
    class store {
        +useStore.js
    }
    class styles {
        +index.css
        +HabitGrid.css
    }
    
    src --> components : Imports
    components --> store : Reads/Writes State
    src --> styles : Global Styles
```

- **`src/components/`**: Modular React components, separated by feature (Inbox, Vault, HabitGrid, etc.).
- **`src/store/useStore.js`**: The single source of truth. Contains all business logic, local storage persistence, and state updates.
- **`src/firebase.js`**: Firebase configuration and authentication helpers.

---

## 📦 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. **Clone the repository** (or download the source):
   ```bash
   git clone https://github.com/Aryan123go/BeFit.git
   cd BeFit
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```

4. **Open the App**:
   Navigate to `http://localhost:5173` in your favorite browser.
   To view the 3D architecture showcase, open `showcase.html` directly in your browser.

---

## 🎨 Design Philosophy
The application leverages **Glassmorphism** and a **Dark Mode First** approach. 
- **Colors**: Vibrant accents (Blue, Green, Rose) against deep slate backgrounds (`#0f172a`).
- **Typography**: Clean, readable sans-serif fonts optimized for data-dense grids.
- **Feedback**: Every action (completing a habit, checking a task) is accompanied by a subtle Framer Motion animation to make the app feel alive and responsive.

---

<div align="center">
  <p>Built with ❤️ for better productivity.</p>
</div>
