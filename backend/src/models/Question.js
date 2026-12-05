const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema(
  { id: { type: String, required: true }, text: { type: String, required: true } },
  { _id: false }
);

// Optional images shown with the question (diagrams, graphs, tables).
// Stored as URLs; the image itself is hosted elsewhere.
const figureSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, default: '' },
    alt: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    chapter: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true, index: true },
    questionText: { type: String, required: true },
    questionType: { type: String, enum: ['mcq'], default: 'mcq' },
    options: {
      type: [optionSchema],
      validate: { validator: (arr) => arr.length >= 2, message: 'A question needs at least 2 options' },
    },
    correctOption: { type: String, required: true },
    explanation: { type: String },
    year: { type: Number },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    tags: { type: [String], default: [] },
    figures: { type: [figureSchema], default: undefined },
  },
  { timestamps: true }
);

questionSchema.index({ chapter: 1, difficulty: 1 });
questionSchema.index({ tags: 1 });

module.exports = mongoose.model('Question', questionSchema);