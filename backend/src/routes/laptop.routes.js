const express = require('express');
const { body } = require('express-validator');
const { getAll, getById, create, update, remove, getStats, bulkCreate } = require('../controllers/laptop.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const router = express.Router();

router.use(authenticate);
router.get('/', getAll);
router.get('/stats', getStats);
router.get('/:id', getById);

router.post('/bulk', bulkCreate);

router.post('/', [
  body('tahunPembelian').isInt().withMessage('Tahun pembelian tidak valid'),
  body('merk').notEmpty().withMessage('Merk wajib diisi'),
  body('model').notEmpty().withMessage('Model wajib diisi'),
  body('deviceName').notEmpty().withMessage('Device name wajib diisi'),
  validate
], create);

router.put('/:id', update);
router.delete('/:id', requireAdmin, remove);

module.exports = router;

