import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Copy, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api, asset, SITE_URL, uid } from '../lib/api';
import { useConfirm, useLoad, useToast } from '../lib/app';
import { COLLECTIONS } from '../schemas';
import { PageHeader, Spinner } from '../components/Layout';
import { resetLinkCache } from '../components/fields';
import NotFound from './NotFound';

function List({ name, schema }) {
  const { data, setData, loading, error } = useLoad(`/site-api/collections/${name}`);
  const [q, setQ] = useState('');
  const toast = useToast();
  const confirm = useConfirm();
  const nav = useNavigate();
  const titleCol = schema.columns.find((c) => c.render === 'title');

  const persistOrder = async (list) => {
    setData(list);
    try {
      await api.put(`/site-api/collections/${name}/reorder`, { ids: list.map((x) => x.id) });
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= data.length) return;
    const next = [...data];
    [next[i], next[j]] = [next[j], next[i]];
    persistOrder(next);
  };
  const togglePublish = async (item) => {
    try {
      const updated = await api.put(`/site-api/collections/${name}/${item.id}`, { published: item.published === false });
      setData(data.map((x) => (x.id === item.id ? updated : x)));
      toast(updated.published ? 'Published' : 'Hidden from website');
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const remove = async (item) => {
    const label = titleCol?.value(item) || schema.singular;
    if (!(await confirm({ title: `Delete “${label}”?`, message: 'This cannot be undone.' }))) return;
    try {
      await api.del(`/site-api/collections/${name}/${item.id}`);
      setData(data.filter((x) => x.id !== item.id));
      resetLinkCache();
      toast('Deleted');
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const duplicate = async (item) => {
    const copy = JSON.parse(JSON.stringify(item));
    delete copy.id;
    const reId = (o) => {
      if (Array.isArray(o)) o.forEach(reId);
      else if (o && typeof o === 'object') {
        if ('id' in o) o.id = uid();
        Object.values(o).forEach(reId);
      }
    };
    reId(copy);
    if (name === 'services') {
      copy.slug = `${item.slug}-copy-${Date.now().toString(36).slice(-4)}`;
      copy.banner = { ...copy.banner, title: `${item.banner?.title || ''} (copy)` };
      copy.published = false;
    }
    try {
      const created = await api.post(`/site-api/collections/${name}`, copy);
      toast('Duplicated');
      nav(`/collections/${name}/${created.id}`);
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  if (error) return <div className="alert alert-error">{error.message}</div>;
  const filtered = (data || []).filter((it) => !q || JSON.stringify(it).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title={schema.title} description={schema.description}>
        <Link className="btn btn-primary" to={`/collections/${name}/new`}>
          <Plus size={16} /> Add {schema.singular}
        </Link>
      </PageHeader>

      <div className="card">
        <div className="table-toolbar">
          <div className="search">
            <Search size={16} />
            <input placeholder={`Search ${schema.title.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <span className="muted small">{data ? `${data.length} total` : ''}</span>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="empty">
            <p>{q ? 'Nothing matches your search.' : `No ${schema.title.toLowerCase()} yet.`}</p>
            {!q && (
              <Link className="btn btn-primary" to={`/collections/${name}/new`}>
                <Plus size={16} /> Add {schema.singular}
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {!q && <th style={{ width: 70 }}>Order</th>}
                  {schema.columns.map((c) => (
                    <th key={c.label}>{c.label}</th>
                  ))}
                  <th style={{ width: 110 }}>Status</th>
                  <th style={{ width: 150 }} className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <tr key={item.id}>
                    {!q && (
                      <td>
                        <div className="order-btns">
                          <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} title="Move up"><ArrowUp size={14} /></button>
                          <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === filtered.length - 1} title="Move down"><ArrowDown size={14} /></button>
                        </div>
                      </td>
                    )}
                    {schema.columns.map((c) => {
                      const v = c.value(item);
                      if (c.render === 'image')
                        return (
                          <td key={c.label}>
                            <div className="thumb">{v ? <img src={asset(v)} alt="" /> : null}</div>
                          </td>
                        );
                      if (c.render === 'title')
                        return (
                          <td key={c.label}>
                            <Link className="cell-title" to={`/collections/${name}/${item.id}`}>{v || <em className="muted">Untitled</em>}</Link>
                            {c.sub && <div className="cell-sub">{c.sub(item)}</div>}
                          </td>
                        );
                      return (
                        <td key={c.label} className={c.mono ? 'mono small' : ''}>{c.clamp ? <div className="clamp">{v}</div> : v}</td>
                      );
                    })}
                    <td>
                      <button className={`status ${item.published === false ? 'off' : 'on'}`} onClick={() => togglePublish(item)} title="Click to toggle">
                        {item.published === false ? 'Hidden' : 'Published'}
                      </button>
                    </td>
                    <td className="right">
                      <div className="row-actions end">
                        {schema.viewUrl && (
                          <a className="icon-btn" href={SITE_URL + schema.viewUrl(item)} target="_blank" rel="noreferrer" title="View on website"><ExternalLink size={16} /></a>
                        )}
                        <Link className="icon-btn" to={`/collections/${name}/${item.id}`} title="Edit"><Pencil size={16} /></Link>
                        <button className="icon-btn" onClick={() => duplicate(item)} title="Duplicate"><Copy size={16} /></button>
                        <button className="icon-btn danger" onClick={() => remove(item)} title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default function CollectionList() {
  const { name } = useParams();
  const schema = COLLECTIONS[name];
  if (!schema) return <NotFound />;
  return <List key={name} name={name} schema={schema} />;
}
