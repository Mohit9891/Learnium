import { Link } from 'react-router-dom';

export default function CatalogPageContent({ page }) {
  const chapters = page.kind === 'chapter';
  return <main className="min-h-[70vh] bg-white px-5 py-10 sm:px-8">
    <div className="mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-ink/60">
        <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/exams">Practice</Link>
        {page.breadcrumbs.map((item) => <span key={item.path} className="contents"><span aria-hidden="true">/</span><Link to={item.path}>{item.name}</Link></span>)}
        <span aria-hidden="true">/</span><span aria-current="page">{page.name}</span>
      </nav>
      <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-violet">Chapter-wise learning</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-ink-deep sm:text-4xl">{page.heading}</h1>
      <p className="mt-5 max-w-3xl leading-7 text-ink/70">{page.description}</p>
      {chapters ? <>
        <section className="mt-8 rounded-xl border border-hairline-cloud p-6">
          <h2 className="font-display text-xl font-semibold">Practise {page.name}</h2>
          <p className="mt-4 leading-7 text-ink/70">Work through {page.questionCount} questions in this chapter, check your answers with instant feedback, and read explanations after each attempt. Your free account saves your progress and mistakes for revision.</p>
          {page.questionCount > 0 ? <Link to={`${page.path}/practice`} className="mt-5 inline-block rounded-lg bg-lime px-5 py-3 font-bold text-ink">Start practice</Link> : <p className="mt-5">Questions coming soon.</p>}
           <p className="mt-3 text-sm text-ink/60">Try the questions free without an account. Sign in only if you want to save progress, streaks and mistakes.</p>
        </section>
        <section className="mt-8"><h2 className="font-display text-xl font-semibold">How to use this chapter test</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 leading-7 text-ink/70"><li>Read each question and select your answer.</li><li>Use the explanation to understand what worked and what needs revision.</li><li>Return to your mistake notebook and retry topics you found difficult.</li></ol>
        </section>
      </> : <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {page.children.map((child) => <section key={child.path} className="rounded-xl border border-hairline-cloud p-5">
          <h2 className="font-display text-xl font-semibold"><Link to={child.path} className="text-violet-deep hover:underline">{child.name}</Link></h2>
          <p className="mt-3 text-sm text-ink/60">{child.noindex ? 'Coverage is being expanded' : `${child.questionCount} practice questions`}</p>
          {child.kind === 'subject' && <ul className="mt-4 space-y-3 text-sm">{child.children.filter((c) => !c.noindex).map((c) => <li key={c.path}><Link to={c.path} className="hover:text-violet hover:underline">{c.name} · {c.questionCount} questions</Link></li>)}</ul>}
        </section>)}
        {!page.children.length && <p>Content coming soon. <Link to="/exams" className="text-violet underline">Browse available exams</Link>.</p>}
      </div>}
    </div>
  </main>;
}
