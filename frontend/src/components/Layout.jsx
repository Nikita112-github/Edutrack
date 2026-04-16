import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import styles from './Layout.module.css';

const NAV = [
  { to: '/students', label: 'All Students', icon: '👥' },
  { to: '/students/new', label: 'Add Student', icon: '➕' },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className={styles.shell}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#3b82f6" fillOpacity="0.15"/>
              <path d="M14 6L20 10V18L14 22L8 18V10L14 6Z" stroke="#60a5fa" strokeWidth="1.5" fill="none"/>
              <circle cx="14" cy="14" r="3" fill="#60a5fa"/>
            </svg>
          </div>
          <div>
            <div className={styles.brandName}>EduTrack</div>
            <div className={styles.brandSub}>Student Management</div>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/students'}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className={styles.navIcon}>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.versionTag}>v1.0.0</div>
          <div className={styles.footerText}>Junior Dev Assessment</div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.hamburger} onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
          <div className={styles.topbarRight}>
            <div className={styles.statusDot} />
            <span className={styles.statusText}>System Online</span>
          </div>
        </header>

        <main className={styles.content + ' fade-in'}>
          {children}
        </main>
      </div>
    </div>
  );
}
