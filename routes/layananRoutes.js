const express = require('express');
const router = express.Router();
const layananController = require('../controllers/layananController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.use(isAuthenticated);

router.get('/', layananController.index);
router.get('/tambah', layananController.createForm);
router.post('/tambah', layananController.store);
router.get('/edit/:id', layananController.editForm);
router.post('/edit/:id', layananController.update);
router.post('/hapus/:id', layananController.destroy);

module.exports = router;

