const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const subjectSlug = (subject) => /^(maths|mathematics)$/i.test(subject) ? 'maths' : subject.toLowerCase();
const classSlug = (name) => name.toLowerCase().replaceAll(' ', '-');
const sum = (rows) => rows.reduce((total, row) => total + row.questionCount, 0);

// Explicit owner approval is required. A larger question bank alone never opts a page in.
export function buildSeoCatalog(catalog, map) {
  const pages = {}, redirects = {}, removed = [], differences = [];
  const matched = new Set();
  const add = (page) => {
    if (pages[page.path]) throw new Error(`Duplicate SEO path: ${page.path}`);
    pages[page.path] = page;
  };
  const redirect = (from, to) => { if (from !== to) redirects[from] = to; };
  const hub = (path, name, kind, children, breadcrumbs) => {
    const rule = map.hubs.find((row) => row.path === path);
    const approved = children.filter((row) => !row.noindex);
    const questionCount = sum(approved);
    const noindex = rule?.action !== 'Index' || questionCount === 0;
    // Hub counts are computed from approved chapters; workbook totals are historical.
    const title = (rule?.title || `${name} MCQ Online Tests`).replace(/\s*\| Learnium$/, '')
      .replace(/\b[\d,]+ Questions\b/g, `${questionCount} Questions`)
      .replace(/All Chapters/gi, 'Available Chapters');
    const description = questionCount
      ? `Explore ${questionCount} ${name} practice MCQs across available chapters, with answers and explanations. Sign in free to practise and save progress.`
      : `${name} content is being prepared. Browse Learnium’s available practice chapters. Sign in free to practise.`;
    const page = { path, name, kind, title, description, heading: (rule?.heading || `${name} practice questions`).replace(/all chapters/gi, 'available chapters'), questionCount, noindex, breadcrumbs, children };
    add(page);
    return page;
  };

  for (const exam of catalog.exams) {
    const examPath = `/exams/${exam.slug}`;
    const examName = exam.slug === 'jee' ? 'JEE' : exam.slug === 'cuet' ? 'CUET' : exam.slug.replace('class-', 'Class ');
    const subjects = [];
    for (const subject of exam.subjects) {
      const subjectPath = `${examPath}/${subjectSlug(subject.name)}`;
      const chapterPages = [];
      for (const chapter of subject.chapters) {
        const rule = map.chapters.find((row) => classSlug(row.className) === exam.slug
          && subjectSlug(row.subject) === subjectSlug(subject.name)
          && normalize(row.chapter) === normalize(chapter.name));
        if (rule) matched.add(rule);
        const legacyPath = `${examPath}/${subject.slug}/${chapter.slug}`;
        if (rule?.action === 'Remove') {
          removed.push(legacyPath, `${subjectPath}/${chapter.slug}`, `/chapters/${chapter.id}/solve`);
          continue;
        }
        const path = rule?.path || `${subjectPath}/${chapter.slug}`;
        const count = chapter.questionCount;
        if (rule && rule.expectedCount !== count) differences.push({ path, expected: rule.expectedCount, actual: count });
        const replaceCount = (text) => text.replace(new RegExp(`\\b${rule?.expectedCount}\\b`, 'g'), String(count));
        const name = rule?.path?.endsWith('/units-and-measurements') ? 'Units and Measurements' : chapter.name;
        const title = rule?.title ? replaceCount(rule.title) : `${name} ${examName} MCQ Online Test`;
        // Preserve workbook topics, but drop unverified question-format promises.
        const description = rule?.description
          ? replaceCount(rule.description).replace(/ Includes case-based and assertion-reason questions\./g, '').replace(/No sign-up\./gi, 'Sign in free to practise.')
          : `${count} ${name} practice questions with answers and explanations. Sign in free to practise.`;
        const page = {
          path, name, kind: 'chapter', chapterId: chapter.id, questionCount: count,
          title, description, heading: rule?.heading ? replaceCount(rule.heading) : `${name} ${examName}: practice questions`,
          noindex: rule?.action !== 'Index' || count < 20,
          breadcrumbs: [{ path: examPath, name: examName }, { path: subjectPath, name: subject.name }],
          updatedAt: chapter.updatedAt || null,
        };
        add(page);
        chapterPages.push(page);
        redirect(legacyPath, path);
        redirect(`${subjectPath}/${chapter.slug}`, path);
        redirect(`/chapters/${chapter.id}/solve`, `${path}/practice`);
      }
      const page = hub(subjectPath, `${examName} ${subject.name === 'Mathematics' ? 'Maths' : subject.name}`, 'subject', chapterPages, [{ path: examPath, name: examName }]);
      subjects.push(page);
      redirect(`${examPath}/${subject.slug}`, subjectPath);
      redirect(`/subjects/${subject.id}/chapters`, subjectPath);
    }
    hub(examPath, examName, 'exam', subjects, []);
    redirect(`/exams/${exam.id}/subjects`, examPath);
  }
  // Publish an honest browseable shell before the optional database setup runs.
  // No fabricated database IDs, chapters, question counts or practice links.
  const jeePath = `/exams/${jee.slug}`;
  const jeeSubjects = jee.subjects.map((subject) => {
    const path = `${jeePath}/${subject.slug}`;
    return pages[path] || hub(path, `${jee.name} ${subject.name}`, 'subject', [], [{ path: jeePath, name: jee.name }]);
  });
  if (!pages[jeePath]) hub(jeePath, jee.name, 'exam', jeeSubjects, []);
  else pages[jeePath].children = [...new Map([...pages[jeePath].children, ...jeeSubjects].map((p) => [p.path, p])).values()];
  const unmatched = map.chapters.filter((row) => row.action === 'Index' && !matched.has(row));
  if (unmatched.length) throw new Error(`Approved chapters missing from catalogue: ${unmatched.map((r) => `${r.className} ${r.chapter}`).join(', ')}`);
  return { pages, redirects, removed: [...new Set(removed)], differences };
}
import jee from '../../../shared/jee-structure.json' with { type: 'json' };
