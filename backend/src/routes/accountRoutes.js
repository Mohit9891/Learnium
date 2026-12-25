const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { changePassword, resetProgress, deleteAccount } = require('../controllers/accountController');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');

router.use(authMiddleware);

router.post('/change-password', body(s.password), changePassword);
router.delete('/progress', body(s.empty), resetProgress);
router.delete('/', body(s.empty), deleteAccount);

module.exports = router;
