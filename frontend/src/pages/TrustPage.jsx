import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Mail } from 'lucide-react';
import { trustPages } from '../content/trustPages';
import { CONTACT_EMAIL, POLICY_DATE } from '../content/siteInfo';
import usePageMeta from '../hooks/usePageMeta';

const references = { exams: ['/exams', 'the exam catalogue'], privacy: ['/privacy', 'Privacy Policy'], terms: ['/terms', 'Terms and Conditions'], about: ['/about', 'About Learnium'], settings: ['/settings', 'Settings'] };
function Text({ children }) {
  return children.split(/(\{\{[a-z]+\}\}|[\w.+-]+@[\w.-]+\.[a-z]+)/g).map((part, i) => {
    if (part === CONTACT_EMAIL) return <a key={i} href={`mailto:${CONTACT_EMAIL}`} className="break-words font-medium text-violet-deep underline underline-offset-4">{part}</a>;
    const ref = references[part.slice(2, -2)];
    if (part.startsWith('{{') && ref) return <Link key={i} to={ref[0]} className="font-medium text-violet-deep underline underline-offset-4">{ref[1]}</Link>;
    return part;
  });
}

export default function TrustPage({ page }) {
  const data = trustPages[page];
  usePageMeta({ title: data.title, description: data.description, path: `/${page}` });
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [page]);

  return (
    <div className="bg-[#fbfaff] text-ink">
      <header className="border-b border-hairline-cloud bg-white">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="font-display text-xl font-bold tracking-tight text-violet-deep">learnium<span className="text-violet">.</span></Link>
          <Link to="/exams" className="inline-flex items-center gap-2 rounded-lg bg-lime px-4 py-2.5 text-sm font-bold text-ink">Explore chapters <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </nav>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-violet"><ArrowLeft size={14} aria-hidden="true" /> Back home</Link>
        <div className="max-w-3xl pb-10 pt-8">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet/20 bg-violet/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-violet-deep"><BookOpen size={14} aria-hidden="true" />{data.eyebrow}</p>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{data.heading}</h1>
          {page !== 'about' && <p className="mt-4 text-sm text-ink/60">Effective date: <time dateTime="2026-12-19">{POLICY_DATE}</time></p>}
          <p className="mt-6 text-base leading-8 text-ink/75 sm:text-lg"><Text>{data.intro}</Text></p>
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
          <aside className="rounded-2xl border border-hairline-cloud bg-white p-5 lg:sticky lg:top-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-ink/50">On this page</p>
            <nav aria-label="On this page" className="flex flex-col gap-1">
              {data.sections.map((section) => <a key={section.id} href={`#${section.id}`} className="rounded-md px-2 py-2 text-sm text-ink/70 hover:bg-violet/5 hover:text-violet-deep">{section.title}</a>)}
            </nav>
          </aside>
          <article className="min-w-0 rounded-2xl border border-hairline-cloud bg-white p-5 sm:p-9">
            {data.summary && <div className="mb-9 rounded-xl border-l-4 border-lime bg-lime/10 p-5 text-base leading-7"><strong className="mb-2 block">In short</strong>{data.summary}</div>}
            <div className="space-y-9">
              {data.sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-6">
                  <h2 id={`${section.id}-heading`} className="mb-4 font-display text-xl font-semibold sm:text-2xl">{section.title}</h2>
                  {section.paragraphs?.map((p, i) => <p key={i} className="mb-4 text-base leading-7 text-ink/80"><Text>{p}</Text></p>)}
                  {section.list && <ul className="list-disc space-y-3 pl-5 text-base leading-7 text-ink/80 marker:text-violet">{section.list.map((p, i) => <li key={i}><Text>{p}</Text></li>)}</ul>}
                  {section.table && <div className="overflow-x-auto rounded-xl border border-hairline-cloud" role="region" aria-label={section.title} tabIndex={0}>
                    <table className="w-full min-w-[560px] text-left text-sm leading-6">
                      <caption className="sr-only">{section.title}</caption>
                      <thead className="bg-violet/5 text-violet-deep"><tr>{section.table.headers.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                      <tbody>{section.table.rows.map((row, i) => <tr key={i} className="border-t border-hairline-cloud align-top">{row.map((cell, j) => j === 0 ? <th key={j} scope="row" className="px-4 py-4 font-medium">{cell}</th> : <td key={j} className="px-4 py-4 text-ink/75">{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>}
                  {section.after?.map((p, i) => <p key={i} className="mt-4 text-base leading-7 text-ink/80"><Text>{p}</Text></p>)}
                </section>
              ))}
            </div>
            <div className="mt-10 flex flex-col items-start gap-3 rounded-xl bg-night p-6 text-white">
              <Mail size={22} className="text-lime" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold">A question we haven’t answered?</h2>
              <a href={`mailto:${CONTACT_EMAIL}`} className="break-all text-sm text-lime underline underline-offset-4">{CONTACT_EMAIL}</a>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
