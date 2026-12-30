const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksiController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.use(isAuthenticated);

router.get('/', transaksiController.index);
router.get('/tambah', transaksiController.createForm);
router.post('/tambah', transaksiController.store);
router.get('/detail/:id', transaksiController.detail);
router.get('/invoice/:id', transaksiController.invoice);
router.post('/status/:id', transaksiController.updateStatus);
router.post('/hapus/:id', transaksiController.destroy);

module.exports = router;

