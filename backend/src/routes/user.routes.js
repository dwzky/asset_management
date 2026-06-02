const express = require('express');
const { getAll, update, remove, getRoles } = require('../controllers/user.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const router = express.Router();

router.use(authenticate);
router.get('/', requireAdmin, getAll);
router.get('/roles', getRoles);
router.put('/:id', requireAdmin, update);
router.delete('/:id', requireAdmin, remove);

module.exports = router;
