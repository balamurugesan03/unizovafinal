import { useRef, useState } from 'react';
import { Copy, ImagePlus, Search, Trash2, Upload } from 'lucide-react';
import { api, asset, formatSize } from '../lib/api';
import { useConfirm, useLoad, useToast } from '../lib/app';
import { PageHeader, Spinner } from '../components/Layout';

export default function Media() {
  const { data, loading, error, reload } = useLoad('/site-api/media');
  const [tab, setTab] = useState('upload');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef();
  const toast = useToast();
  const confirm = useConfirm();

  const upload = async (files) => {
    if (!files?.length) return;
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    setBusy(true);
    try {
      const up = await api.post('/site-api/media', fd);
      toast(`${up.length} image${up.length > 1 ? 's' : ''} uploaded`);
      setTab('upload');
      reload();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const remove = async (m) => {
    if (!(await confirm({ title: `Delete ${m.name}?`, message: 'Pages still using this image will show it as missing.' }))) return;
    try {
      await api.del(`/site-api/media/${encodeURIComponent(m.name)}`);
      toast('Image deleted');
      reload();
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const copy = (m) => {
    navigator.clipboard?.writeText(m.url);
    toast('Path copied');
  };

  if (error) return <div className="alert alert-error">{error.message}</div>;
  const items = (data || []).filter((m) => m.source === tab).filter((m) => m.url.toLowerCase().includes(q.toLowerCase()));
  const uploads = (data || []).filter((m) => m.source === 'upload').length;

  return (
    <>
      <PageHeader title="Media library" description="Upload images once and use them anywhere on the website.">
        <button className="btn btn-primary" onClick={() => fileRef.current.click()} disabled={busy}>
          <Upload size={16} /> {busy ? 'Uploading…' : 'Upload images'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
      </PageHeader>

      <div
        className={`card dropzone ${drag ? 'drag' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
      >
        <div className="table-toolbar">
          <div className="tabs">
            <button className={tab === 'upload' ? 'active' : ''} onClick={() => setTab('upload')}>Uploads ({uploads})</button>
            <button className={tab === 'theme' ? 'active' : ''} onClick={() => setTab('theme')}>Theme images</button>
          </div>
          <div className="search">
            <Search size={16} />
            <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : items.length === 0 ? (
          <div className="empty">
            <ImagePlus size={36} />
            <p>{tab === 'upload' ? 'Drag & drop images here, or click “Upload images”.' : 'No images found.'}</p>
          </div>
        ) : (
          <div className="media-grid lib">
            {items.map((m) => (
              <div key={m.url} className="media-card">
                <div className="media-img"><img src={asset(m.url)} alt="" loading="lazy" /></div>
                <div className="media-info">
                  <div className="media-name" title={m.url}>{m.name}</div>
                  <div className="muted small">{formatSize(m.size)}</div>
                </div>
                <div className="media-actions">
                  <button className="icon-btn" onClick={() => copy(m)} title="Copy path"><Copy size={15} /></button>
                  {m.source === 'upload' && (
                    <button className="icon-btn danger" onClick={() => remove(m)} title="Delete"><Trash2 size={15} /></button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
