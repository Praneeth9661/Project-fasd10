import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import CoursesPage from './pages/CoursesPage';
import UsersPage from './pages/UsersPage';
import AssignmentsPage from './pages/AssignmentsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import ContentPage from './pages/ContentPage';
import './index.css';

function AppShell() {
  const { currentUser, logout } = useApp();
  const [screen, setScreen] = useState('login'); // 'login' | 'signup'
  const [activePage, setActivePage] = useState('dashboard');

  if (!currentUser) {
    if (screen === 'signup') {
      return <SignupPage onSignup={() => { }} onGoLogin={() => setScreen('login')} />;
    }
    return <LoginPage onLogin={() => { }} onGoSignup={() => setScreen('signup')} />;
  }

  const handleLogout = () => {
    logout();
    setScreen('login');
    setActivePage('dashboard');
  };

  const pageMap = {
    dashboard: <Dashboard />,
    courses: <CoursesPage view="browse" />,
    'my-courses': <CoursesPage view="my-learning" />,
    users: <UsersPage />,
    assignments: <AssignmentsPage />,
    announcements: <AnnouncementsPage />,
    analytics: <AnalyticsPage />,
    settings: <SettingsPage />,
    content: <ContentPage />,
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} onLogout={handleLogout} />
      <main className="main-content">
        <TopHeader activePage={activePage} />
        <div className="page-content">
          {pageMap[activePage] ?? <Dashboard />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
