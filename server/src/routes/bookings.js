const router = require('express').Router();
const { getMyBookings, getAllBookings, createBooking, cancelBooking } = require('../controllers/bookingController');
const { verifyToken, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/mine', verifyToken, getMyBookings);
router.get('/', verifyToken, adminOnly, getAllBookings);
router.post('/', verifyToken, upload.single('attachment'), createBooking);
router.patch('/:id/cancel', verifyToken, cancelBooking);

module.exports = router;