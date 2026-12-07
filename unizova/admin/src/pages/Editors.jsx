import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Save, Undo2 } from 'lucide-react';
import { api, SITE_URL, slugify } from '../lib/api';
import { useConfirm, useToast } from '../lib/app';
import { CONTENT, COLLECTIONS } from '../schemas';
import { SchemaForm, resetLinkCache } from '../components/fields';
import { PageHeader, Spinner } from '../components/Layout';
import NotFound from './NotFound';

// Shared editing behaviour: dirty tracking, Ctrl+S, leave-page warning.
function useEditor(initial, saveFn, afterSave) {
  const [value, setValue] = useState(initial);
  const allowNav = useRef(false);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const dirty = value !== null && JSON.stringify(value) !== saved;

  const reset = useCallback((v) => {
    setValue(v);
    setSaved(JSON.stringify(v));
  }, []);

  const save = useCallback(async () => {
    if ((!dirty && !afterSave) || saving) return;
    setSaving(true);
    try {
      const result = await saveFn(value);
      if (result) reset(result);
      if (afterSave) {
        allowNav.current = true;
        afterSave(result);
      } else toast('Changes saved');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, saveFn, afterSave, value, reset, toast]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    const onUnload = (e) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [save, dirty]);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !allowNav.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    confirm({ title: 'Discard unsaved changes?', message: 'You have changes that have not been saved.', confirmText: 'Discard' }).then((ok) =>
      ok ? blocker.proceed() : blocker.reset()
    );
  }, [blocker, confirm]);

  const discard = () => setValue(JSON.parse(saved));
  return { value, setValue, reset, save, saving, dirty, discard };
}

function SaveBar({ dirty, saving, onSave, onDiscard, isNew }) {
  return (
    <div className={`save-bar ${dirty ? 'show' : ''}`}>
      <span className="save-bar-text">
        <span className="dot" /> {isNew ? 'New item — not saved yet' : 'You have unsaved changes'}
      </span>
      {!isNew && (
        <button className="btn btn-ghost btn-sm" onClick={onDiscard} disabled={saving}>
          <Undo2 size={15} /> Discard
        </button>
      )}
      <button className="btn btn-primary btn-sm" onClick={onSave} disabled={saving}>
        <Save size={15} /> {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  );
}

function SectionNav({ sections }) {
  return (
    <nav className="section-nav">
      <div className="section-nav-title">On this page</div>
      {sections.map((s, i) => (
        <a key={s.title} href={`#section-${i}`} onClick={(e) => {
          e.preventDefault();
          document.getElementById(`section-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}>
          {s.title}
        </a>
      ))}
    </nav>
  );
}

function EditorLayout({ sections, value, setValue }) {
  return (
    <div className="editor-grid">
      <div className="editor-main">
        <SchemaForm sections={sections} value={value} onChange={setValue} />
      </div>
      {sections.length > 2 && <SectionNav sections={sections} />}
    </div>
  );
}

// ---------------- Singleton content (home, about, settings…) ----------------
function ContentForm({ name, schema, initial }) {
  const saveFn = useCallback((v) => api.put(`/site-api/content/${name}`, v), [name]);
  const ed = useEditor(initial, saveFn);
  return (
    <>
      <PageHeader title={schema.title} description={schema.description}>
        {schema.view && (
          <a className="btn btn-secondary" href={SITE_URL + schema.view} target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> View page
          </a>
        )}
        <button className="btn btn-primary" onClick={ed.save} disabled={!ed.dirty || ed.saving}>
          <Save size={16} /> {ed.saving ? 'Saving…' : 'Save'}
        </button>
      </PageHeader>
      <EditorLayout sections={schema.sections} value={ed.value} setValue={ed.setValue} />
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={ed.save} onDiscard={ed.discard} />
    </>
  );
}

export function ContentEditor() {
  const { name } = useParams();
  const schema = CONTENT[name];
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    setData(null);
    if (schema) api.get(`/site-api/content/${name}`).then(setData).catch(setError);
  }, [name, schema]);
  if (!schema) return <NotFound />;
  if (error) return <div className="alert alert-error">{error.message}</div>;
  if (!data) return <Spinner />;
  return <ContentForm key={name} name={name} schema={schema} initial={data} />;
}

// ---------------- Collection item editor ----------------
function CollectionForm({ name, schema, initial, isNew }) {
  const nav = useNavigate();
  const toast = useToast();
  const saveFn = useCallback(
    async (v) => {
      const body = { ...v };
      if (name === 'services') {
        body.slug = slugify(body.slug || body.banner?.title || '');
        if (!body.slug) throw new Error('Please enter a URL slug or a banner heading.');
      }
      for (const s of schema.sections) {
        for (const f of s.fields) {
          if (f.required && !(s.name ? body[s.name]?.[f.name] : body[f.name])) throw new Error(`${f.label} is required.`);
        }
      }
      if (isNew) {
        const created = await api.post(`/site-api/collections/${name}`, body);
        resetLinkCache();
        return created;
      }
      const updated = await api.put(`/site-api/collections/${name}/${v.id}`, body);
      resetLinkCache();
      return updated;
    },
    [name, isNew, schema]
  );
  const afterCreate = useCallback(
    (created) => {
      toast(`${schema.singular[0].toUpperCase() + schema.singular.slice(1)} created`);
      nav(`/collections/${name}/${created.id}`, { replace: true });
    },
    [name, nav, schema, toast]
  );
  const ed = useEditor(initial, saveFn, isNew ? afterCreate : null);
  const title = isNew
    ? `New ${schema.singular}`
    : schema.columns.find((c) => c.render === 'title')?.value(ed.value) || `Edit ${schema.singular}`;

  return (
    <>
      <PageHeader title={title} back={{ to: `/collections/${name}`, label: schema.title }}>
        {!isNew && schema.viewUrl && (
          <a className="btn btn-secondary" href={SITE_URL + schema.viewUrl(ed.value)} target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> View page
          </a>
        )}
        <button className="btn btn-primary" onClick={ed.save} disabled={(!ed.dirty && !isNew) || ed.saving}>
          <Save size={16} /> {ed.saving ? 'Saving…' : isNew ? 'Create' : 'Save'}
        </button>
      </PageHeader>
      <EditorLayout sections={schema.sections} value={ed.value} setValue={ed.setValue} />
      <SaveBar dirty={ed.dirty || isNew} isNew={isNew} saving={ed.saving} onSave={ed.save} onDiscard={ed.discard} />
    </>
  );
}

export function CollectionEditor() {
  const { name, id } = useParams();
  const schema = COLLECTIONS[name];
  const isNew = id === 'new';
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const defaults = useMemo(() => JSON.parse(JSON.stringify(schema?.defaults || {})), [schema]);

  useEffect(() => {
    setData(null);
    setError(null);
    if (!schema) return;
    if (isNew) setData(defaults);
    else api.get(`/site-api/collections/${name}/${id}`).then(setData).catch(setError);
  }, [name, id, isNew, schema, defaults]);

  if (!schema) return <NotFound />;
  if (error) return <div className="alert alert-error">{error.message}</div>;
  if (!data) return <Spinner />;
  return <CollectionForm key={`${name}-${id}`} name={name} schema={schema} initial={data} isNew={isNew} />;
}
