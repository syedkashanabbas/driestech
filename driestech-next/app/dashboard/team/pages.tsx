'use client';
import { useEffect, useState } from 'react';
import { Icon, ago } from '../parts';
import { Avatar, nameOf, to, useWork, type Doc, type Project } from './kit';
import { Crumb, Head, ProjectCrumb, Star, Tree } from './shell';
import { Editor, More, Options, Pop, Rich, flip } from './ui';

const at = (p: Project | undefined, id?: number | string) => (p ? to(p, 'pages', ...(id ? [id] : [])) : id ? `docs/${id}` : 'docs');

export function Pages({ p }: { p?: Project }) {
  const { t, can, go } = useWork(), l = t.docs.filter((d) => (p ? d.project_id === p.id : true)).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return <><Head crumbs={<>{p && <ProjectCrumb p={p} />}<Crumb n="Pages" icon="docs" /></>}>{can('docs.edit') && <button type="button" className="w-btn w-btn--go" onClick={() => go(at(p, 'new'))}><Icon n="plus" /><span>New page</span></button>}</Head>
    <div className="w-body"><div className="w-main">{l.length ? <ul className="w-lines">{l.map((d) => { const q = t.projects.find((x) => x.id === d.project_id), up = t.docs.find((x) => x.id === d.parent_id); return <li key={d.id}><button type="button" onClick={() => go(at(q, d.id))}><Icon n="docs" /><b dir="auto">{d.title}</b>{up && <small dir="auto">in {up.title}</small>}</button>{!p && <span className="w-badge">{q?.name || 'Company'}</span>}<small>{ago(d.updated_at)}</small><Avatar id={d.updated_by} /><Star kind="doc" id={d.id} /></li>; })}</ul>
      : <div className="w-none"><b>Write it once</b><p>What people ask twice belongs on a page, so nobody has to wait for an answer from another time zone.</p>{can('docs.edit') && <button type="button" className="w-btn w-btn--go" onClick={() => go(at(p, 'new'))}>Write the first page</button>}</div>}</div></div></>;
}

/** id 0: a new page. */
export function PageView({ id, p }: { id: number; p?: Project }) {
  const { t, can, run, ask, go, route } = useWork(), [d, setD] = useState<(Doc & { body: string }) | null>(null), [err, setErr] = useState(''), [edit, setEdit] = useState(!id), [title, setTitle] = useState(''), [body, setBody] = useState(''), [busy, setBusy] = useState(false);
  const inside = id ? 0 : Number(route.at(-1)) || 0, up = t.docs.find((x) => x.id === (d?.parent_id || inside)), kids = t.docs.filter((x) => id && x.parent_id === id), may = can('docs.edit');
  const load = async () => { const r = await fetch(`/api/team?kind=doc&id=${id}`, { cache: 'no-store' }).then((x) => x.json()).catch(() => ({ error: 'No connection.' })); if (r.error) setErr(r.error === 'unavailable' ? 'Could not load this page.' : r.error); else { setErr(''); setD(r); setTitle(r.title); setBody(r.body); } };
  useEffect(() => { if (id) load(); }, [id]); // eslint-disable-line
  const save = async (text = body, quiet = false) => {
    if (!title.trim() || busy) return; setBusy(true); setErr('');
    const r = await run('doc-save', { ...(id ? { id, was: d?.updated_at } : {}), title: title.trim(), body: text, project_id: p?.id ?? null }, quiet ? '' : 'Page saved');
    if (r.error) { setErr(r.error); setBusy(false); return; }
    if (!id && r.id && inside) await run('doc-move', { id: r.id, parent_id: inside }, '');
    setBusy(false); if (!id && r.id) go(at(p, r.id)); else { setEdit(false); load(); }
  };
  return <><Head crumbs={<>{p ? <ProjectCrumb p={p} /> : null}<Crumb n="Pages" icon="docs" at={at(p)} />{up && <Crumb n={up.title} at={at(p, up.id)} />}<Crumb n={id ? d?.title || 'Page' : 'New page'} /></>}>
      {edit ? <><button type="button" className="w-btn" onClick={() => { if (!id) return go(at(p)); setEdit(false); setTitle(d!.title); setBody(d!.body); setErr(''); }}>Cancel</button><button type="button" className="w-btn w-btn--go" disabled={busy || !title.trim()} onClick={() => save()}>{busy ? 'Saving…' : 'Save page'}</button></>
        : d && <><Star kind="doc" id={id} />{may && <><button type="button" className="w-btn" onClick={() => go(`${at(p, 'new')}/${id}`)}><Icon n="plus" /><span>Sub-page</span></button><Pop end cls="w-btn" wide={280} title="Move this page" face={<><Icon n="parent" /><span>Move</span></>} panel={(c) => <Options hint="Put it inside" opts={[{ v: null, n: 'Top level' }, ...t.docs.filter((x) => x.id !== id && x.project_id === (p?.id ?? null)).map((x) => ({ v: x.id, n: x.title, i: <Icon n="docs" /> }))]} on={(v) => v === (d.parent_id || null)} pick={async (v) => { c(); const r = await run('doc-move', { id, parent_id: v }, 'Page moved'); if (!r.error) load(); }} />} /><button type="button" className="w-btn w-btn--go" onClick={() => setEdit(true)}>Edit</button>
          <More acts={[{ n: 'Delete', i: 'trash', bad: true, run: () => ask({ title: `Delete ${d.title}?`, text: kids.length ? 'The page is gone for good. The pages inside it move up.' : 'The page is gone for good.', yes: 'Delete page', run: async () => { const r = await run('doc-delete', { id }, 'Page deleted'); if (!r.error) go(at(p)); } }) }]} /></>}</>}</Head>
    <div className="w-body"><div className="w-main"><article className="w-page">{err && <p role="alert" className="form__err">{err}</p>}
      {edit ? <><input className="w-item__title" dir="auto" autoFocus={!id} value={title} maxLength={160} placeholder="Title" aria-label="Title" onChange={(e) => setTitle(e.target.value)} /><p className="dim">{p ? `Everyone in ${p.name} can read this.` : 'Everyone in the company can read this.'}</p><Editor value={body} set={setBody} rows={18} max={30000} hint="Start writing. Use the buttons below, or type # for a heading and - for a list." send={() => save()} /></>
        : d ? <><h2 className="w-page__title" dir="auto">{d.title}</h2><p className="dim">{nameOf(t, d.updated_by)} changed it {ago(d.updated_at)}</p>{d.body ? <Rich body={d.body} tick={may ? (n) => { const v = flip(d.body, n); setBody(v); setD({ ...d, body: v }); save(v, true); } : undefined} /> : <p className="dim">This page is empty.</p>}{kids.length > 0 && <section className="w-part w-page__kids"><header><h3>Pages inside</h3></header><Tree p={p} at="" up={id} deep={1} /></section>}</>
        : !err && <div className="task__wait" role="status" aria-label="Loading"><i className="sk" style={{ height: 28, width: '50%', borderRadius: 5 }} /><i className="sk" style={{ height: 14, width: '80%', borderRadius: 4 }} /><i className="sk" style={{ height: 14, width: '66%', borderRadius: 4 }} /></div>}</article></div></div></>;
}
