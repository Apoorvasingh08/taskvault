// frontend/src/components/Navbar.jsx
// Top navigation bar — shows user email, role badge, logout button

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>🔐 TaskVault</span>
      {user && (
        <div style={styles.right}>
          <span style={styles.email}>{user.email}</span>
          <span style={{
            ...styles.badge,
            background: user.role === 'admin' ? '#7c3aed' : '#0891b2',
          }}>
            {user.role}
          </span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 24px', height: '60px', background: '#1e293b',
    color: '#fff', position: 'sticky', top: 0, zIndex: 100,
  },
  brand: { fontSize: '18px', fontWeight: '700', letterSpacing: '0.5px' },
  right: { display: 'flex', alignItems: 'center', gap: '12px' },
  email: { fontSize: '14px', color: '#94a3b8' },
  badge: {
    fontSize: '11px', fontWeight: '600', padding: '2px 10px',
    borderRadius: '20px', color: '#fff', textTransform: 'uppercase',
  },
  logoutBtn: {
    background: 'transparent', border: '1px solid #475569',
    color: '#cbd5e1', padding: '6px 14px', borderRadius: '6px',
    cursor: 'pointer', fontSize: '13px',
  },
};

export default Navbar;
