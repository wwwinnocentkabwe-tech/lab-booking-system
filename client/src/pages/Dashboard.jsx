import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { CalendarDays, MapPin, Users } from 'lucide-react';

const Dashboard = () => {
  const [labs, setLabs] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedLab, setSelectedLab] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/labs').then(r => setLabs(r.data)).catch(() => toast.error('Failed to load labs'));
  }, []);

  const loadSlots = async (lab) => {
    setSelectedLab(lab);
    setLoading(true);
    try {
      const { data } = await API.get(`/slots?lab_id=${lab.id}`);
      setSlots(data.filter(s => s.is_available));
    } catch {
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Toaster />
      <Navbar />
      <div style={styles.page}>
        <h2 style={styles.heading}>Available Labs</h2>
        <p style={styles.sub}>Select a lab to view available time slots</p>

        <div style={styles.grid}>
          {labs.map(lab => (
            <div key={lab.id} style={styles.card} onClick={() => loadSlots(lab)}>
              <div style={styles.cardIcon}><CalendarDays size={28} color="#4f46e5" /></div>
              <h3 style={styles.cardTitle}>{lab.name}</h3>
              <p style={styles.cardInfo}><MapPin size={13} /> {lab.location}</p>
              <p style={styles.cardInfo}><Users size={13} /> Capacity: {lab.capacity}</p>
              <p style={styles.cardDesc}>{lab.description}</p>
              <button style={styles.viewBtn}>View Slots</button>
            </div>
          ))}
        </div>

        {selectedLab && (
          <div style={styles.slotsSection}>
            <h3 style={styles.slotHeading}>Available Slots — {selectedLab.name}</h3>
            {loading ? <p>Loading slots...</p> : slots.length === 0 ? (
              <p style={styles.noSlots}>No available slots for this lab.</p>
            ) : (
              <div style={styles.slotGrid}>
                {slots.map(slot => (
                  <div key={slot.id} style={styles.slotCard}>
                    <p style={styles.slotDate}>📅 {new Date(slot.date).toDateString()}</p>
                    <p style={styles.slotTime}>🕐 {slot.start_time} — {slot.end_time}</p>
                    <button style={styles.bookBtn} onClick={() => navigate(`/book/${slot.id}`)}>
                      Book This Slot
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { padding: '32px', maxWidth: 1100, margin: '0 auto' },
  heading: { fontSize: 26, fontWeight: 700, color: '#1f2937' },
  sub: { color: '#6b7280', marginTop: 4, marginBottom: 28 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid #e5e7eb' },
  cardIcon: { marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: 700, color: '#1f2937', marginBottom: 8 },
  cardInfo: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#6b7280', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#9ca3af', marginTop: 8, marginBottom: 16 },
  viewBtn: { width: '100%', padding: '9px', backgroundColor: '#ede9fe', color: '#4f46e5', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  slotsSection: { marginTop: 40 },
  slotHeading: { fontSize: 20, fontWeight: 700, marginBottom: 16, color: '#1f2937' },
  noSlots: { color: '#6b7280', fontStyle: 'italic' },
  slotGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 },
  slotCard: { backgroundColor: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  slotDate: { fontWeight: 600, marginBottom: 6, color: '#374151' },
  slotTime: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  bookBtn: { width: '100%', padding: '9px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
};

export default Dashboard;