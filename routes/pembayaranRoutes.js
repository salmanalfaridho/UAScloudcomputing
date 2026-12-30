const express = require('express');
const router = express.Router();
const pembayaranController = require('../controllers/pembayaranController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.use(isAuthenticated);

router.get('/', pembayaranController.index);
router.get('/bayar/:id', pembayaranController.bayarForm);
router.post('/bayar/:id', pembayaranController.processPayment);

module.exports = router;

