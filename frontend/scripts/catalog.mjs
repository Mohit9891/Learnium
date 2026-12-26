// Read-only public catalogue export. Never uses database credentials or answers.
export async function collectCatalog(apiBase, fetcher = fetch) {
  const base = apiBase.replace(/\/$/, '');
  async function get(path, optional = false) {
    const response = await fetcher(`${base}${path}`, { signal: AbortSignal.timeout(120000) });
    if (optional && response.status === 404) return null;
    if (!response.ok) throw new Error(`Public catalogue request failed (${response.status}): ${path}`);
    return response.json();
  }
  const summary = await get('/catalog/summary', true);
  if (summary) return validateCatalog(summary);
  // Supports the currently deployed backend until the aggregate endpoint rolls out.
  const { exams } = await get('/exams');
  const result = [];
  for (const exam of exams.filter((item) => ['class-10', 'class-11', 'class-12', 'cuet', 'jee'].includes(item.slug))) {
    const { subjects } = await get(`/exams/${exam._id}/subjects`);
    const items = [];
    for (const subject of subjects) {
      const { chapters } = await get(`/subjects/${subject._id}/chapters`);
      const rows = [];
      for (const chapter of chapters) {
        const count = await get(`/explore?chapterId=${chapter._id}&limit=1`);
        if (!Number.isInteger(count.total) || count.total < 0) throw new Error('Missing chapter question count');
        rows.push({ id: chapter._id, name: chapter.name, slug: chapter.slug, questionCount: count.total, updatedAt: null });
      }
      items.push({ id: subject._id, name: subject.name, slug: subject.slug, chapters: rows, questionCount: rows.reduce((sum, row) => sum + row.questionCount, 0) });
    }
    result.push({ id: exam._id, name: exam.name, slug: exam.slug, subjects: items, questionCount: items.reduce((sum, item) => sum + item.questionCount, 0) });
  }
  return validateCatalog({ exams: result });
}

export function validateCatalog(data) {
  const id = /^[a-f\d]{24}$/i;
  const slug = /^[a-z\d]+(?:-[a-z\d]+)*$/;
  const check = (item) => {
    if (!id.test(item.id) || !slug.test(item.slug) || typeof item.name !== 'string' || !item.name.trim() || !Number.isInteger(item.questionCount) || item.questionCount < 0) throw new Error('Invalid catalogue metadata');
  };
  if (!Array.isArray(data.exams) || !data.exams.length) throw new Error('Empty catalogue export');
  const slugs = new Set();
  for (const exam of data.exams) {
    check(exam);
    if (slugs.has(exam.slug)) throw new Error('Duplicate exam slug');
    slugs.add(exam.slug);
    if (!Array.isArray(exam.subjects)) throw new Error('Missing subjects');
    for (const subject of exam.subjects) {
      check(subject);
      if (!Array.isArray(subject.chapters)) throw new Error('Missing chapters');
      subject.chapters.forEach(check);
      if (subject.questionCount !== subject.chapters.reduce((sum, row) => sum + row.questionCount, 0)) throw new Error('Subject counts disagree');
    }
    if (exam.questionCount !== exam.subjects.reduce((sum, row) => sum + row.questionCount, 0)) throw new Error('Exam counts disagree');
  }
  return data;
}
