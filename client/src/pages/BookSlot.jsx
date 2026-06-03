import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';

const BookSlot = () => {
  const { slotId } = useParams();
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('');
  const [file, setFile] = useState(null);
  const [slot, setSlot] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get(`/slots?slot_id=${slotId}`).catch(() => {});
  }, [slotId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('slot_id', slotId);
      formData.append('purpose', purpose);
      if (file) formData.append('attachment', file);

      await API.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Slot booked successfully!');
      setTimeout(() => navigate('/my-bookings'), 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Toaster />
      <Navbar />
      <div style={styles.page}>
        <div style={styles.card}>
          <h2 style={styles.title}>Book a Lab Slot</h2>
          <p style={styles.sub}>Slot ID: <strong>{slotId}</strong></p>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Purpose of Booking</label>
              <textarea
                style={styles.textarea} required rows={4}
                placeholder="e.g. Group project for FSWD assignment"
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Supporting Document (optional)</label>
              <input
                type="file" accept=".jpg,.jpeg,.png,.pdf"
                style={styles.fileInput}
                onChange={e => setFile(e.target.files[0])}
              />
              <small style={styles.hint}>JPEG, PNG or PDF — max 5MB</small>
            </div>
            <div style={styles.actions}>
              <button type="button" style={styles.cancelBtn} onClick={() => navigate('/dashboard')}>
                Cancel
              </button>
              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f3f4f6' },
  card: { backgroundColor: '#fff', padding: '40px 36px', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.1)', width: '100%', maxWidth: 480 },
  title: { fontSize: 22, fontWeight: 700, color: '#1f2937', marginBottom: 6 },
  sub: { fontSize: 13, color: '#6b7280', marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  textarea: { padding: '10px 14px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, resize: 'vertical', outline: 'none' },
  fileInput: { padding: '8px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13 },
  hint: { color: '#9ca3af', fontSize: 12 },
  actions: { display: 'flex', gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, padding: '11px', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  submitBtn: { flex: 2, padding: '11px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
};

export default BookSlot;