import { useEffect, useState } from 'react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';

const statusColor = { pending: '#fbbf24', confirmed: '#10b981', cancelled: '#ef4444' };

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const { data } = await API.get('/bookings/mine');
      setBookings(data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await API.patch(`/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <div>
      <Toaster />
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>My Bookings</h2>
        {loading ? <p>Loading...</p> : bookings.length === 0 ? (
          <p style={styles.empty}>You have no bookings yet.</p>
        ) : (
          <div style={styles.list}>
            {bookings.map(b => (
              <div key={b.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div>
                    <h3 style={styles.labName}>{b.lab_name}</h3>
                    <p style={styles.location}>📍 {b.location}</p>
                  </div>
                  <span style={{ ...styles.badge, backgroundColor: statusColor[b.status] + '22', color: statusColor[b.status] }}>
                    {b.status.toUpperCase()}
                  </span>
                </div>
                <div style={styles.details}>
                  <p>📅 {new Date(b.date).toDateString()}</p>
                  <p>🕐 {b.start_time} — {b.end_time}</p>
                  <p>📝 {b.purpose}</p>
                </div>
                {b.status !== 'cancelled' && (
                  <button style={styles.cancelBtn} onClick={() => cancelBooking(b.id)}>
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { padding: '32px', maxWidth: 800, margin: '0 auto' },
  heading: { fontSize: 26, fontWeight: 700, color: '#1f2937', marginBottom: 24 },
  empty: { color: '#6b7280', fontStyle: 'italic' },
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #e5e7eb' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  labName: { fontSize: 17, fontWeight: 700, color: '#1f2937' },
  location: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  badge: { padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  details: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, color: '#374151', marginBottom: 16 },
  cancelBtn: { padding: '8px 20px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
};

export default MyBookings;