const pool = require('../config/db');

const getSlots = async (req, res) => {
  const { lab_id, date } = req.query;
  try {
    let query = `SELECT ts.*, l.name AS lab_name FROM time_slots ts
                 JOIN labs l ON l.id = ts.lab_id WHERE 1=1`;
    const params = [];
    if (lab_id) { params.push(lab_id); query += ` AND ts.lab_id = $${params.length}`; }
    if (date)   { params.push(date);   query += ` AND ts.date = $${params.length}`; }
    query += ' ORDER BY ts.date, ts.start_time';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createSlot = async (req, res) => {
  const { lab_id, date, start_time, end_time } = req.body;
  if (!lab_id || !date || !start_time || !end_time)
    return res.status(400).json({ message: 'All fields required.' });
  try {
    const result = await pool.query(
      `INSERT INTO time_slots (lab_id, date, start_time, end_time)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [lab_id, date, start_time, end_time]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteSlot = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM time_slots WHERE id=$1', [id]);
    res.json({ message: 'Slot deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getSlots, createSlot, deleteSlot };