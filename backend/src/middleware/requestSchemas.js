const { z } = require('zod');

const text = (max, min = 0) => z.string().trim().min(min).max(max);
const id = z.string().regex(/^[a-f\d]{24}$/i);
const name = text(80, 2);
const password = z.string().min(8).max(72).refine((v) => Buffer.byteLength(v, 'utf8') <= 72);
const loginPassword = z.string().min(1).max(1024);
const email = z.string().trim().toLowerCase().max(254).email();
const difficulty = z.enum(['easy', 'medium', 'hard']);
const option = z.strictObject({ id: text(16, 1), text: text(4000, 1) });
const questionFields = {
  questionText: text(20000, 1), options: z.array(option).min(2).max(5),
  correctOption: text(16, 1), explanation: text(20000).optional(),
  difficulty: difficulty.optional(), year: z.number().int().min(1900).max(2100).nullable().optional(),
  tags: z.array(text(80, 1)).max(20).optional(),
};
const question = z.strictObject(questionFields).refine((q) =>
  new Set(q.options.map((o) => o.id)).size === q.options.length && q.options.some((o) => o.id === q.correctOption),
{ message: 'Option IDs must be unique and include correctOption' });
const content = { name, slug: text(100, 1).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional() };
const orderIndex = z.number().int().min(0).max(10000);
const schemas = {
  register: z.strictObject({ name, email, password }),
  login: z.strictObject({ email, password: loginPassword }),
  forgot: z.strictObject({ email }),
  reset: z.strictObject({ token: z.string().regex(/^[a-f\d]{64}$/i), password }),
  google: z.strictObject({ idToken: z.string().min(1).max(16384) }),
  empty: z.strictObject({}),
  password: z.strictObject({ currentPassword: loginPassword, newPassword: password }),
  role: z.strictObject({ role: z.enum(['student', 'admin']) }),
  exam: z.strictObject(content),
  rename: z.strictObject({ name }),
  subject: z.strictObject({ ...content, examId: id }),
  chapter: z.strictObject({ ...content, subjectId: id, orderIndex: orderIndex.optional() }),
  chapterPatch: z.strictObject({ name: name.optional(), orderIndex: orderIndex.optional() }).refine((v) => Object.keys(v).length > 0),
  question: z.strictObject({ chapterId: id, ...questionFields }),
  questionPatch: z.strictObject(questionFields).partial().refine((v) => Object.keys(v).length > 0),
  bulk: z.strictObject({ chapterId: id, questions: z.array(question).min(1).max(500) }),
  attempt: z.strictObject({ selectedOption: text(16, 1), timeTakenSec: z.number().min(0).max(86400).optional() }),
  mistake: z.strictObject({ reviewStatus: z.enum(['unreviewed', 'reviewing', 'learned']).optional(), notes: text(2000).optional() }).refine((v) => Object.keys(v).length > 0),
};
function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) return res.status(400).json({ message: 'Invalid request body' });
    req.body = result.data;
    next();
  };
}
const integerQuery = (min, max) => z.string().regex(/^\d{1,6}$/).refine((v) => Number(v) >= min && Number(v) <= max);
const querySchema = z.strictObject({
  page: integerQuery(1, 10000).optional(), limit: integerQuery(1, 100).optional(),
  days: integerQuery(1, 30).optional(), year: integerQuery(1900, 2100).optional(),
  search: text(100).optional(), role: z.enum(['student', 'admin']).optional(),
  difficulty: difficulty.optional(), solved: z.enum(['solved', 'unsolved', 'wrong', 'bookmarked']).optional(),
  status: z.enum(['unreviewed', 'reviewing', 'learned']).optional(),
  examId: id.optional(), subjectId: id.optional(), chapterId: id.optional(),
});
function validateQuery(req, res, next) {
  // Retired OAuth callbacks do not consume their query values.
  if (req.path === '/auth/google/callback') return next();
  if (!querySchema.safeParse(req.query).success) return res.status(400).json({ message: 'Invalid query parameters' });
  next();
}
module.exports = { schemas, validateBody, validateQuery, question };
