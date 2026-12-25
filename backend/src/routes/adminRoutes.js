const express = require('express');
const multer = require('multer');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdminGoogle, auditAdmin } = require('../middleware/adminSecurity');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');
const { validateObjectIdParam } = require('../middleware/validate');
const admin = require('../controllers/adminController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 1 },
  fileFilter: (req, file, cb) => {
    if (['text/csv', 'application/vnd.ms-excel'].includes(file.mimetype) && /\.csv$/i.test(file.originalname)) cb(null, true);
    else cb(Object.assign(new Error('Only CSV files are allowed'), { status: 400 }));
  },
});

router.use(authMiddleware, requireAdminGoogle, auditAdmin);

router.get('/overview', admin.overview);
router.get('/stats/chapters', admin.chapterStats);

router.get('/users', admin.listUsers);
router.patch('/users/:id/role', validateObjectIdParam('id'), body(s.role), admin.updateUserRole);
router.delete('/users/:id', validateObjectIdParam('id'), body(s.empty), admin.deleteUser);

router.post('/exams', body(s.exam), admin.createExam);
router.patch('/exams/:id', validateObjectIdParam('id'), body(s.rename), admin.updateExam);
router.delete('/exams/:id', validateObjectIdParam('id'), body(s.empty), admin.deleteExam);
router.post('/subjects', body(s.subject), admin.createSubject);
router.patch('/subjects/:id', validateObjectIdParam('id'), body(s.rename), admin.updateSubject);
router.delete('/subjects/:id', validateObjectIdParam('id'), body(s.empty), admin.deleteSubject);
router.post('/chapters', body(s.chapter), admin.createChapter);
router.patch('/chapters/:id', validateObjectIdParam('id'), body(s.chapterPatch), admin.updateChapter);
router.delete('/chapters/:id', validateObjectIdParam('id'), body(s.empty), admin.deleteChapter);

router.get('/questions', admin.listQuestions);
router.post('/questions', body(s.question), admin.createQuestion);
router.patch('/questions/:id', validateObjectIdParam('id'), body(s.questionPatch), admin.updateQuestion);
router.delete('/questions/:id', validateObjectIdParam('id'), body(s.empty), admin.deleteQuestion);
router.post('/questions/bulk', body(s.bulk), admin.bulkQuestions);
router.post('/questions/import', upload.single('file'), admin.importCsv);

module.exports = router;
