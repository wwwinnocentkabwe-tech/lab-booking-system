const pool = require('../config/db');

const getAllLabs = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM labs ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createLab = async (req, res) => {
  const { name, location, capacity, description } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  if (!name || !capacity)
    return res.status(400).json({ message: 'Name and capacity are required.' });
  try {
    const result = await pool.query(
      `INSERT INTO labs (name, location, capacity, description, image_url)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name, location, capacity, description, image_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateLab = async (req, res) => {
  const { id } = req.params;
  const { name, location, capacity, description } = req.body;
  try {
    const result = await pool.query(
      `UPDATE labs SET name=$1, location=$2, capacity=$3, description=$4 WHERE id=$5 RETURNING *`,
      [name, location, capacity, description, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Lab not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteLab = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM labs WHERE id=$1', [id]);
    res.json({ message: 'Lab deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllLabs, createLab, updateLab, deleteLab };