const router = require('express').Router();
const { getAllLabs, createLab, updateLab, deleteLab } = require('../controllers/labController');
const { verifyToken, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getAllLabs);
router.post('/', verifyToken, adminOnly, upload.single('image'), createLab);
router.put('/:id', verifyToken, adminOnly, updateLab);
router.delete('/:id', verifyToken, adminOnly, deleteLab);

module.exports = router;