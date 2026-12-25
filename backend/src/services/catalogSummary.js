const { Exam, Subject, Chapter, Question } = require('../models');

async function getCatalogSummary() {
  const [exams, subjects, chapters, counts] = await Promise.all([
    Exam.find().select('_id name slug').lean(),
    Subject.find().select('_id name slug exam').lean(),
    Chapter.find().select('_id name slug subject orderIndex').sort({ orderIndex: 1 }).lean(),
    Question.aggregate([{ $group: { _id: '$chapter', questionCount: { $sum: 1 }, updatedAt: { $max: '$updatedAt' } } }]),
  ]);
  const byChapter = new Map(counts.map((row) => [String(row._id), row]));
  const result = exams.map((exam) => {
    const examSubjects = subjects.filter((subject) => String(subject.exam) === String(exam._id)).map((subject) => {
      const subjectChapters = chapters.filter((chapter) => String(chapter.subject) === String(subject._id)).map((chapter) => ({
        id: String(chapter._id), name: chapter.name, slug: chapter.slug,
        questionCount: byChapter.get(String(chapter._id))?.questionCount || 0,
        updatedAt: byChapter.get(String(chapter._id))?.updatedAt || null,
      }));
      return { id: String(subject._id), name: subject.name, slug: subject.slug, chapters: subjectChapters,
        questionCount: subjectChapters.reduce((sum, c) => sum + c.questionCount, 0) };
    });
    return { id: String(exam._id), name: exam.name, slug: exam.slug, subjects: examSubjects,
      questionCount: examSubjects.reduce((sum, subject) => sum + subject.questionCount, 0) };
  });
  return { exams: result };
}
module.exports = { getCatalogSummary };
