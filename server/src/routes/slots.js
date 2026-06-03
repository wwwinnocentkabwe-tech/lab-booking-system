const router = require('express').Router();
const { getSlots, createSlot, deleteSlot } = require('../controllers/slotController');
const { verifyToken, adminOnly } = require('../middleware/auth');

router.get('/', verifyToken, getSlots);
router.post('/', verifyToken, adminOnly, createSlot);
router.delete('/:id', verifyToken, adminOnly, deleteSlot);

module.exports = router;