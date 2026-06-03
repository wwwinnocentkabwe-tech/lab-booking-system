import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, FlaskConical } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <FlaskConical size={22} color="#4f46e5" />
        <span style={styles.brandText}>ZUT Lab Booking</span>
      </div>
      <div style={styles.links}>
        {user?.role === 'admin' ? (
          <>
            <Link to="/admin" style={styles.link}>Dashboard</Link>
            <Link to="/admin/labs" style={styles.link}>Manage Labs</Link>
            <Link to="/admin/slots" style={styles.link}>Manage Slots</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" style={styles.link}>Home</Link>
            <Link to="/my-bookings" style={styles.link}>My Bookings</Link>
          </>
        )}
        <span style={styles.userInfo}>{user?.name}</span>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 32px', backgroundColor: '#fff',
    borderBottom: '1px solid #e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 8 },
  brandText: { fontWeight: 700, fontSize: 18, color: '#1f2937' },
  links: { display: 'flex', alignItems: 'center', gap: 20 },
  link: { textDecoration: 'none', color: '#4b5563', fontWeight: 500, fontSize: 14 },
  userInfo: { fontSize: 13, color: '#6b7280', borderLeft: '1px solid #e5e7eb', paddingLeft: 16 },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '6px 14px', backgroundColor: '#fee2e2',
    color: '#dc2626', border: 'none', borderRadius: 8,
    cursor: 'pointer', fontWeight: 600, fontSize: 13,
  },
};

export default Navbar;