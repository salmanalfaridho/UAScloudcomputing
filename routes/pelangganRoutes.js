const express = require('express');
const router = express.Router();
const pelangganController = require('../controllers/pelangganController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.use(isAuthenticated);

router.get('/', pelangganController.index);
router.get('/tambah', pelangganController.createForm);
router.post('/tambah', pelangganController.store);
router.get('/edit/:id', pelangganController.editForm);
router.post('/edit/:id', pelangganController.update);
router.post('/hapus/:id', pelangganController.destroy);

module.exports = router;

