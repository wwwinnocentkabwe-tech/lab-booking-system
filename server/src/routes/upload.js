const router = require('express').Router();
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
  res.json({
    message: 'File uploaded successfully.',
    url: `/uploads/${req.file.filename}`
  });
});

module.exports = router;