const mongoose = require('mongoose');
const { Question, Report } = require('../models');
const { REPORT_REASONS, REPORT_STATUSES } = require('../models/Report');

// POST /api/questions/:id/report  (public; guests allowed)
// Body: { reason, message? }
async function createReport(req, res, next) {
  try {
    const { reason } = req.body || {};
    let { message } = req.body || {};
    if (!REPORT_REASONS.includes(reason)) {
      return res.status(400).json({ message: `reason must be one of: ${REPORT_REASONS.join(', ')}` });
    }
    if (message !== undefined && message !== null && typeof message !== 'string') {
      return res.status(400).json({ message: 'message must be text' });
    }
    message = (message || '').trim();
    if (message.length > 500) return res.status(400).json({ message: 'message must be 500 characters or fewer' });

    const question = await Question.findById(req.params.id).select('_id chapter');
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const userId = req.user && req.user.id && mongoose.Types.ObjectId.isValid(req.user.id) ? req.user.id : null;
    const report = await Report.create({
      question: question._id,
      chapter: question.chapter,
      reason,
      message,
      user: userId,
    });
    res.status(201).json({ message: 'Thanks, we will take a look.', reportId: report._id });
  } catch (err) {
    next(err);
  }
}

const REPORT_POPULATE = [
  { path: 'question', select: 'questionText options correctOption explanation difficulty year tags figures chapter' },
  {
    path: 'chapter',
    select: 'name subject',
    populate: { path: 'subject', select: 'name exam', populate: { path: 'exam', select: 'name' } },
  },
  { path: 'user', select: 'name email' },
];

// GET /api/admin/reports?status=open|resolved|all&page=&limit=
async function listReports(req, res, next) {
  try {
    const { status = 'open', page = 1, limit = 20 } = req.query;
    if (status !== 'all' && !REPORT_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'status must be open, resolved or all' });
    }
    const filter = status === 'all' ? {} : { status };
    const pg = Math.max(parseInt(page, 10) || 1, 1);
    const lm = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const [reports, total, open, resolved] = await Promise.all([
      Report.find(filter)
        .sort({ createdAt: -1 })
        .skip((pg - 1) * lm)
        .limit(lm)
        .populate(REPORT_POPULATE)
        .lean(),
      Report.countDocuments(filter),
      Report.countDocuments({ status: 'open' }),
      Report.countDocuments({ status: 'resolved' }),
    ]);
    res.json({ reports, page: pg, limit: lm, total, counts: { open, resolved } });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/admin/reports/:id  { status: 'open' | 'resolved' }
async function updateReport(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!REPORT_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'status must be open or resolved' });
    }
    const update = status === 'resolved' ? { status, resolvedAt: new Date() } : { status, $unset: { resolvedAt: 1 } };
    const report = await Report.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' })
      .populate(REPORT_POPULATE)
      .lean();
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/reports/:id  (dismiss)
async function deleteReport(req, res, next) {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({ message: 'Report dismissed' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createReport, listReports, updateReport, deleteReport };
