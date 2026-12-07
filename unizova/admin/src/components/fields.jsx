import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, GripVertical, ImagePlus, Plus, Trash2, Upload, X, Search } from 'lucide-react';
import { api, asset, SITE_URL, slugify, uid } from '../lib/api';
import { useToast } from '../lib/app';

// ---------------- Link suggestions ----------------
let linkCache = null;
function useLinkOptions() {
  const [opts, setOpts] = useState([]);
  useEffect(() => {
    linkCache ||= api
      .get('/site-api/collections/services')
      .then((list) => [
        { value: '/', label: 'Home' },
        { value: '/about-us', label: 'About Us' },
        { value: '/industries', label: 'Industries' },
        { value: '/contact-us', label: 'Contact Us' },
        ...list.map((s) => ({ value: '/' + s.slug, label: s.banner?.title || s.slug })),
      ])
      .catch(() => []);
    linkCache.then(setOpts);
  }, []);
  return opts;
}
export const resetLinkCache = () => (linkCache = null);

// ---------------- Media picker ----------------
export function MediaPicker({ onSelect, onClose }) {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('upload');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const load = () => api.get('/site-api/media').then(setItems).catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    load();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const upload = async (files) => {
    if (!files?.length) return;
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    setBusy(true);
    try {
      const up = await api.post('/site-api/media', fd);
      toast(`${up.length} image${up.length > 1 ? 's' : ''} uploaded`);
      if (up.length === 1) return onSelect(up[0].url);
      setTab('upload');
      await load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const shown = (items || []).filter((m) => (tab === 'upload' ? m.source === 'upload' : m.source === 'theme')).filter((m) => m.url.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal modal-lg" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Choose image</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-toolbar">
          <div className="tabs">
            <button className={tab === 'upload' ? 'active' : ''} onClick={() => setTab('upload')}>Uploads</button>
            <button className={tab === 'theme' ? 'active' : ''} onClick={() => setTab('theme')}>Theme images</button>
          </div>
          <div className="search">
            <Search size={16} />
            <input placeholder="Search images…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => fileRef.current.click()} disabled={busy}>
            <Upload size={16} /> {busy ? 'Uploading…' : 'Upload'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
        </div>
        <div
          className="modal-body media-grid-wrap"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            upload(e.dataTransfer.files);
          }}
        >
          {!items ? (
            <div className="empty">Loading…</div>
          ) : shown.length === 0 ? (
            <div className="empty">
              <ImagePlus size={32} />
              <p>{tab === 'upload' ? 'No uploads yet. Drop images here or click Upload.' : 'No images found.'}</p>
            </div>
          ) : (
            <div className="media-grid">
              {shown.map((m) => (
                <button key={m.url} className="media-tile" onClick={() => onSelect(m.url)} title={m.url}>
                  <img src={asset(m.url)} alt="" loading="lazy" />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- Inputs ----------------
function ImageField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="image-field">
      <button type="button" className={`image-preview ${value ? '' : 'empty'}`} onClick={() => setOpen(true)}>
        {value ? <img src={asset(value)} alt="" /> : <ImagePlus size={22} />}
      </button>
      <div className="image-meta">
        <input className="input input-sm mono" value={value || ''} placeholder="/site-uploads/image.jpg" onChange={(e) => onChange(e.target.value)} />
        <div className="row-actions">
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setOpen(true)}>
            <ImagePlus size={14} /> {value ? 'Change' : 'Choose'}
          </button>
          {value && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => onChange('')}>
              Remove
            </button>
          )}
        </div>
      </div>
      {open && (
        <MediaPicker
          onClose={() => setOpen(false)}
          onSelect={(url) => {
            onChange(url);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

function LinkField({ value, onChange, id }) {
  const opts = useLinkOptions();
  return (
    <>
      <input id={id} className="input" list={`${id}-list`} value={value || ''} placeholder="/contact-us or https://…" onChange={(e) => onChange(e.target.value)} />
      <datalist id={`${id}-list`}>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </datalist>
    </>
  );
}

function Toggle({ value, onChange, label }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track"><span className="toggle-thumb" /></span>
      <span>{label}</span>
    </label>
  );
}

function Repeater({ field, value = [], onChange, path }) {
  const [open, setOpen] = useState(() => new Set());
  const items = Array.isArray(value) ? value : [];
  const set = (next) => onChange(next);
  const toggle = (itemId) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(itemId) ? n.delete(itemId) : n.add(itemId);
      return n;
    });
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
  };
  const add = () => {
    const item = { id: uid(), ...(field.defaults || {}) };
    set([...items, item]);
    setOpen((s) => new Set(s).add(item.id));
  };
  const duplicate = (i) => {
    const copy = JSON.parse(JSON.stringify(items[i]));
    const reId = (o) => {
      if (Array.isArray(o)) o.forEach(reId);
      else if (o && typeof o === 'object') {
        if ('id' in o) o.id = uid();
        Object.values(o).forEach(reId);
      }
    };
    reId(copy);
    const next = [...items];
    next.splice(i + 1, 0, copy);
    set(next);
  };
  const singleImage = field.fields.length === 1 && field.fields[0].type === 'image';

  return (
    <div className="repeater">
      {items.length === 0 && <div className="repeater-empty">No items yet.</div>}
      {items.map((item, i) => {
        const isOpen = open.has(item.id) || singleImage;
        const label = (field.itemLabel ? field.itemLabel(item, i) : '') || `Item ${i + 1}`;
        return (
          <div key={item.id || i} className={`repeater-item ${isOpen ? 'open' : ''}`}>
            <div className="repeater-head" onClick={() => !singleImage && toggle(item.id)}>
              <GripVertical size={16} className="muted" />
              <span className="repeater-index">{i + 1}</span>
              <span className="repeater-label">{singleImage ? (item.image ? item.image.split('/').pop() : 'No image') : label}</span>
              <div className="repeater-actions" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="icon-btn" title="Move up" onClick={() => move(i, -1)} disabled={i === 0}><ChevronUp size={16} /></button>
                <button type="button" className="icon-btn" title="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}><ChevronDown size={16} /></button>
                <button type="button" className="icon-btn" title="Duplicate" onClick={() => duplicate(i)}><Copy size={15} /></button>
                <button type="button" className="icon-btn danger" title="Remove" onClick={() => set(items.filter((_, k) => k !== i))}><Trash2 size={15} /></button>
              </div>
            </div>
            {isOpen && (
              <div className="repeater-body">
                <Fields fields={field.fields} value={item} onChange={(v) => set(items.map((x, k) => (k === i ? v : x)))} path={`${path}-${i}`} />
              </div>
            )}
          </div>
        );
      })}
      <button type="button" className="btn btn-dashed" onClick={add}>
        <Plus size={16} /> {field.addLabel || 'Add item'}
      </button>
    </div>
  );
}

// How the page will look in Google results.
function SerpPreview({ seo }) {
  const cut = (s = '', n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
  let host = 'your-website.com';
  try {
    host = new URL(SITE_URL || window.location.origin).host;
  } catch {
    /* keep default */
  }
  return (
    <div className="serp">
      <div className="serp-label">Google preview</div>
      <div className="serp-site">
        <span className="serp-fav" />
        <div>
          <div className="serp-name">{host}</div>
          <div className="serp-url">https://{host} › …</div>
        </div>
      </div>
      <div className="serp-title">{cut(seo.title || 'Page heading | Site name (automatic)', 62)}</div>
      <div className="serp-desc">{cut(seo.description || 'Add a meta description to control the text Google shows here. Without one, the page intro is used.', 160)}</div>
      {seo.noindex && <div className="serp-warn">This page is hidden from search engines.</div>}
    </div>
  );
}

function Field({ field, value, onChange, path, parent }) {
  const id = `f-${path}`;
  let input;
  switch (field.type) {
    case 'textarea':
      input = <textarea id={id} className="input" rows={field.rows || 3} value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'number':
      input = <input id={id} type="number" className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
      break;
    case 'toggle':
      return (
        <div className={`field ${field.half ? 'half' : ''}`}>
          <Toggle value={value} onChange={onChange} label={field.label} />
          {field.help && <p className="help">{field.help}</p>}
        </div>
      );
    case 'select':
      input = (
        <select id={id} className="input" value={value ?? ''} onChange={(e) => onChange(field.number ? Number(e.target.value) : e.target.value)}>
          <option value="" disabled>Select…</option>
          {field.options.map((o) => {
            const opt = typeof o === 'object' ? o : { value: o, label: String(o) };
            return <option key={opt.value} value={opt.value}>{opt.label}</option>;
          })}
        </select>
      );
      break;
    case 'image':
      input = <ImageField value={value} onChange={onChange} />;
      break;
    case 'link':
      input = <LinkField id={id} value={value} onChange={onChange} />;
      break;
    case 'slug':
      input = (
        <div className="input-group">
          <span className="input-prefix">/</span>
          <input id={id} className="input mono" value={value ?? ''} onChange={(e) => onChange(slugify(e.target.value))} onBlur={(e) => onChange(slugify(e.target.value))} />
          {!value && parent?.banner?.title && (
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => onChange(slugify(parent.banner.title))}>Generate</button>
          )}
        </div>
      );
      break;
    case 'repeater':
      input = <Repeater field={field} value={value} onChange={onChange} path={path} />;
      break;
    case 'group':
      input = (
        <div className="group-box">
          <Fields fields={field.fields} value={value || {}} onChange={onChange} path={path} />
        </div>
      );
      break;
    case 'serp':
      return (
        <div className="field">
          <SerpPreview seo={parent || {}} />
        </div>
      );
    default:
      input = <input id={id} type="text" className="input" value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  const len = typeof value === 'string' ? value.length : 0;
  return (
    <div className={`field ${field.half ? 'half' : ''} ${field.type === 'repeater' ? 'full' : ''}`}>
      <label htmlFor={id} className="label">
        {field.label}
        {field.required && <span className="req">*</span>}
        {field.counter && <span className={`counter ${len > field.counter ? 'over' : ''}`}>{len}/{field.counter}</span>}
      </label>
      {input}
      {field.help && <p className="help">{field.help}</p>}
    </div>
  );
}

export function Fields({ fields, value = {}, onChange, path = 'root' }) {
  return (
    <div className="fields">
      {fields
        .filter((f) => !f.showIf || f.showIf(value))
        .map((f) => (
          <Field key={f.name} field={f} parent={value} value={value?.[f.name]} path={`${path}-${f.name}`} onChange={(v) => onChange({ ...value, [f.name]: v })} />
        ))}
    </div>
  );
}

export function Section({ section, value, onChange, index }) {
  const [open, setOpen] = useState(!section.collapsed);
  const scoped = section.name ? value?.[section.name] || {} : value;
  const setScoped = (v) => onChange(section.name ? { ...value, [section.name]: v } : v);
  return (
    <section className="card" id={`section-${index}`}>
      <button type="button" className="card-head" onClick={() => setOpen(!open)}>
        <div>
          <h2 className="card-title">{section.title}</h2>
          {section.description && <p className="card-desc">{section.description}</p>}
        </div>
        <ChevronDown size={18} className={`chev ${open ? 'up' : ''}`} />
      </button>
      {open && (
        <div className="card-body">
          <Fields fields={section.fields} value={scoped} onChange={setScoped} path={`s${index}`} />
        </div>
      )}
    </section>
  );
}

export function SchemaForm({ sections, value, onChange }) {
  return sections.map((s, i) => <Section key={s.title} index={i} section={s} value={value} onChange={onChange} />);
}
