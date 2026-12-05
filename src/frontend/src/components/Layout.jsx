import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PhoneCall,
  ShieldAlert,
  FileCheck2,
  FlaskConical,
  BarChart3,
  FileText,
  Settings,
  LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/calls', label: 'Call Monitoring', icon: PhoneCall },
  { to: '/violations', label: 'Violations', icon: ShieldAlert },
  { to: '/policies', label: 'Policy Management', icon: FileCheck2 },
  { to: '/adversarial', label: 'Adversarial Testing', icon: FlaskConical },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Audit Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Layout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('voxguard_user') || '{}');

  function handleLogout() {
    localStorage.removeItem('voxguard_token');
    localStorage.removeItem('voxguard_user');
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">VG</div>
          <div>
            <div className="brand-title">VoxGuard</div>
            <div className="brand-sub">AI Safety & Invariants</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: '12px', padding: '0 6px' }}>
            <div style={{ fontWeight: 600 }}>{user.name || 'Auditor'}</div>
            <div style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '11px' }}>
              {user.role || 'auditor'}
            </div>
          </div>
          <button className="btn btn-sm" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
