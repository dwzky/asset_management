const express = require('express');
const { getByLaptop, getAll, create, update, remove } = require('../controllers/history.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const router = express.Router();

router.use(authenticate);
router.get('/', getAll);
router.get('/laptop/:laptopId', getByLaptop);
router.post('/laptop/:laptopId', create);
router.put('/:id', update);
router.delete('/:id', requireAdmin, remove);

module.exports = router;
