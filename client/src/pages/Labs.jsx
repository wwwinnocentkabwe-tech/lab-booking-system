import { useEffect, useState } from 'react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast, { Toaster } from 'react-hot-toast';
import { Trash2, PlusCircle, CalendarPlus } from 'lucide-react';

const Labs = () => {
  const [labs, setLabs] = useState([]);
  const [form, setForm] = useState({ name: '', location: '', capacity: '', description: '' });
  const [slotForm, setSlotForm] = useState({ lab_id: '', date: '', start_time: '', end_time: '' });
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchLabs = async () => {
    const { data } = await API.get('/labs');
    setLabs(data);
  };

  useEffect(() => { fetchLabs(); }, []);

  const createLab = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/labs', form);
      toast.success('Lab created!');
      setForm({ name: '', location: '', capacity: '', description: '' });
      fetchLabs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lab');
    } finally {
      setLoading(false);
    }
  };

  const deleteLab = async (id) => {
    if (!confirm('Delete this lab and all its slots?')) return;
    try {
      await API.delete(`/labs/${id}`);
      toast.success('Lab deleted');
      fetchLabs();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const createSlot = async (e) => {
    e.preventDefault();
    try {
      await API.post('/slots', slotForm);
      toast.success('Slot created!');
      setSlotForm({ lab_id: '', date: '', start_time: '', end_time: '' });
      setShowSlotForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create slot');
    }
  };

  return (
    <div>
      <Toaster />
      <Navbar />
      <div style={styles.page}>
        <div style={styles.topRow}>
          <h2 style={styles.heading}>Manage Labs</h2>
          <button style={styles.slotToggleBtn} onClick={() => setShowSlotForm(!showSlotForm)}>
            <CalendarPlus size={16} /> {showSlotForm ? 'Hide Slot Form' : 'Add Time Slot'}
          </button>
        </div>

        <div style={styles.formCard}>
          <h3 style={styles.formTitle}><PlusCircle size={18} /> Add New Lab</h3>
          <form onSubmit={createLab} style={styles.form}>
            <input style={styles.input} required placeholder="Lab Name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
            <input style={styles.input} placeholder="Location" value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })} />
            <input style={styles.input} type="number" required placeholder="Capacity" value={form.capacity}
              onChange={e => setForm({ ...form, capacity: e.target.value })} />
            <input style={styles.input} placeholder="Description" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? 'Creating...' : 'Create Lab'}
            </button>
          </form>
        </div>

        {showSlotForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}><CalendarPlus size={18} /> Add Time Slot</h3>
            <form onSubmit={createSlot} style={styles.form}>
              <select style={styles.input} required value={slotForm.lab_id}
                onChange={e => setSlotForm({ ...slotForm, lab_id: e.target.value })}>
                <option value="">Select Lab</option>
                {labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <input style={styles.input} type="date" required value={slotForm.date}
                onChange={e => setSlotForm({ ...slotForm, date: e.target.value })} />
              <input style={styles.input} type="time" required value={slotForm.start_time}
                onChange={e => setSlotForm({ ...slotForm, start_time: e.target.value })} />
              <input style={styles.input} type="time" required value={slotForm.end_time}
                onChange={e => setSlotForm({ ...slotForm, end_time: e.target.value })} />
              <button type="submit" style={styles.submitBtn}>Create Slot</button>
            </form>
          </div>
        )}

        <div style={styles.grid}>
          {labs.map(lab => (
            <div key={lab.id} style={styles.labCard}>
              <div style={styles.labTop}>
                <h3 style={styles.labName}>{lab.name}</h3>
                <button style={styles.deleteBtn} onClick={() => deleteLab(lab.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
              <p style={styles.labInfo}>📍 {lab.location}</p>
              <p style={styles.labInfo}>👥 Capacity: {lab.capacity}</p>
              <p style={styles.labDesc}>{lab.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { padding: '32px', maxWidth: 1100, margin: '0 auto' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  heading: { fontSize: 26, fontWeight: 700, color: '#1f2937' },
  slotToggleBtn: { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  formCard: { backgroundColor: '#fff', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #e5e7eb' },
  formTitle: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#1f2937' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 },
  input: { padding: '10px 14px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, outline: 'none' },
  submitBtn: { padding: '10px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', gridColumn: '1 / -1' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 },
  labCard: { backgroundColor: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  labTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  labName: { fontSize: 16, fontWeight: 700, color: '#1f2937' },
  deleteBtn: { padding: '6px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 6, cursor: 'pointer' },
  labInfo: { fontSize: 13, color: '#6b7280', marginBottom: 4 },
  labDesc: { fontSize: 13, color: '#9ca3af', marginTop: 8 },
};

export default Labs;