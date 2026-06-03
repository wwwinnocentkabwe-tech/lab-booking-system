const pool = require('../config/db');

const getMyBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, ts.date, ts.start_time, ts.end_time, l.name AS lab_name, l.location
       FROM bookings b
       JOIN time_slots ts ON ts.id = b.slot_id
       JOIN labs l ON l.id = ts.lab_id
       WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, u.name AS student_name, u.email,
              ts.date, ts.start_time, ts.end_time,
              l.name AS lab_name, l.location
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN time_slots ts ON ts.id = b.slot_id
       JOIN labs l ON l.id = ts.lab_id
       ORDER BY b.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createBooking = async (req, res) => {
  const { slot_id, purpose } = req.body;
  const attachment_url = req.file ? `/uploads/${req.file.filename}` : null;
  if (!slot_id) return res.status(400).json({ message: 'slot_id is required.' });

  try {
    // Check slot availability
    const slot = await pool.query('SELECT * FROM time_slots WHERE id=$1', [slot_id]);
    if (slot.rows.length === 0) return res.status(404).json({ message: 'Slot not found.' });
    if (!slot.rows[0].is_available) return res.status(409).json({ message: 'Slot already booked.' });

    // Check user doesn't already have a booking for this slot
    const duplicate = await pool.query(
      'SELECT id FROM bookings WHERE user_id=$1 AND slot_id=$2 AND status != $3',
      [req.user.id, slot_id, 'cancelled']
    );
    if (duplicate.rows.length > 0)
      return res.status(409).json({ message: 'You already have a booking for this slot.' });

    const result = await pool.query(
      `INSERT INTO bookings (user_id, slot_id, purpose, attachment_url)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.user.id, slot_id, purpose, attachment_url]
    );

    // Mark slot as unavailable
    await pool.query('UPDATE time_slots SET is_available=false WHERE id=$1', [slot_id]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const cancelBooking = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await pool.query('SELECT * FROM bookings WHERE id=$1', [id]);
    if (booking.rows.length === 0) return res.status(404).json({ message: 'Booking not found.' });

    // Students can only cancel their own
    if (req.user.role !== 'admin' && booking.rows[0].user_id !== req.user.id)
      return res.status(403).json({ message: 'Not authorized.' });

    await pool.query('UPDATE bookings SET status=$1 WHERE id=$2', ['cancelled', id]);
    // Free the slot back up
    await pool.query('UPDATE time_slots SET is_available=true WHERE id=$1', [booking.rows[0].slot_id]);

    res.json({ message: 'Booking cancelled successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMyBookings, getAllBookings, createBooking, cancelBooking };