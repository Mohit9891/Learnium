const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { validateObjectIdParam } = require('../middleware/validate');
const { getMistakes, updateMistake } = require('../controllers/mistakeController');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');

router.get('/', authMiddleware, getMistakes);
router.patch('/:id', authMiddleware, validateObjectIdParam('id'), body(s.mistake), updateMistake);

module.exports = router;
