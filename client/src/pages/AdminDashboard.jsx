import { useEffect, useState } from 'react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';

const statusColor = { pending: '#fbbf24', confirmed: '#10b981', cancelled: '#ef4444' };

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const { data } = await API.get('/bookings');
      setBookings(data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/bookings/${id}/cancel`);
      toast.success(`Booking ${status}`);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div>
      <Toaster />
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>All Bookings</h2>
        <p style={styles.sub}>{bookings.length} total booking(s)</p>
        {loading ? <p>Loading...</p> : bookings.length === 0 ? (
          <p style={styles.empty}>No bookings yet.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Lab</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Purpose</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id} style={styles.tr}>
                    <td style={styles.td}><strong>{b.student_name}</strong><br /><small>{b.email}</small></td>
                    <td style={styles.td}>{b.lab_name}<br /><small>{b.location}</small></td>
                    <td style={styles.td}>{new Date(b.date).toDateString()}</td>
                    <td style={styles.td}>{b.start_time} — {b.end_time}</td>
                    <td style={styles.td}>{b.purpose || '—'}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: statusColor[b.status] + '22', color: statusColor[b.status] }}>
                        {b.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {b.status !== 'cancelled' && (
                        <button style={styles.cancelBtn} onClick={() => updateStatus(b.id, 'cancelled')}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { padding: '32px', maxWidth: 1200, margin: '0 auto' },
  heading: { fontSize: 26, fontWeight: 700, color: '#1f2937' },
  sub: { color: '#6b7280', marginTop: 4, marginBottom: 24 },
  empty: { color: '#6b7280', fontStyle: 'italic' },
  tableWrap: { overflowX: 'auto', backgroundColor: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.07)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #e5e7eb' },
  tr: { borderBottom: '1px solid #f3f4f6' },
  td: { padding: '14px 16px', fontSize: 14, color: '#374151', verticalAlign: 'top' },
  badge: { padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  cancelBtn: { padding: '5px 14px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 12 },
};

export default AdminDashboard;