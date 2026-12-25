const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');
const {
  validateObjectIdParam,
  validateDifficultyQuery,
} = require('../middleware/validate');
const {
  getQuestionsByChapter,
  getQuestionById,
  submitAttempt,
  bookmarkQuestion,
  removeBookmark,
} = require('../controllers/questionController');

// Hybrid access: catalog browsing (exams/subjects/chapters) stays public,
// but solving requires an account — fetching a chapter's questions and
// submitting an attempt are protected. Answers are still stripped on reads.
router.get(
  '/chapters/:chapterId/questions',
  authMiddleware,
  validateObjectIdParam('chapterId'),
  validateDifficultyQuery,
  getQuestionsByChapter
);
router.get('/questions/:id', optionalAuth, validateObjectIdParam('id'), getQuestionById);
router.post(
  '/questions/:id/attempt',
  authMiddleware,
  validateObjectIdParam('id'),
  body(s.attempt),
  submitAttempt
);
router.post('/questions/:id/bookmark', authMiddleware, validateObjectIdParam('id'), body(s.empty), bookmarkQuestion);
router.delete(
  '/questions/:id/bookmark',
  authMiddleware,
  validateObjectIdParam('id'),
  body(s.empty),
  removeBookmark
);

module.exports = router;
