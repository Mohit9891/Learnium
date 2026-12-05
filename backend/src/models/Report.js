const mongoose = require('mongoose');

const REPORT_REASONS = ['wrong_answer', 'wrong_question', 'typo', 'missing_or_wrong_figure', 'other'];
const REPORT_STATUSES = ['open', 'resolved'];

// A student's (or guest's) report that something is wrong with a question.
const reportSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
    chapter: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    message: { type: String, maxlength: 500, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: REPORT_STATUSES, default: 'open', index: true },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
module.exports.REPORT_REASONS = REPORT_REASONS;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
