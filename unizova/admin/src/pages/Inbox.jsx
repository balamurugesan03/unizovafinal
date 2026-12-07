import { useMemo, useState } from 'react';
import { Download, Inbox as InboxIcon, Mail, MailOpen, Phone, Reply, Search, Trash2 } from 'lucide-react';
import { api, formatDate } from '../lib/api';
import { useConfirm, useLoad, useToast } from '../lib/app';
import { PageHeader, Spinner } from '../components/Layout';

export function Messages() {
  const { data, setData, loading, error } = useLoad('/site-api/messages');
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  const list = useMemo(
    () =>
      (data || [])
        .filter((m) => (filter === 'unread' ? !m.read : true))
        .filter((m) => !q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q.toLowerCase())),
    [data, filter, q]
  );
  const current = data?.find((m) => m.id === selected);

  const setRead = async (m, read) => {
    try {
      await api.patch(`/site-api/messages/${m.id}`, { read });
      setData((d) => d.map((x) => (x.id === m.id ? { ...x, read } : x)));
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const open = (m) => {
    setSelected(m.id);
    if (!m.read) setRead(m, true);
  };
  const remove = async (m) => {
    if (!(await confirm({ title: 'Delete this message?', message: `From ${m.name} <${m.email}>` }))) return;
    try {
      await api.del(`/site-api/messages/${m.id}`);
      setData((d) => d.filter((x) => x.id !== m.id));
      setSelected(null);
      toast('Message deleted');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  if (error) return <div className="alert alert-error">{error.message}</div>;
  const unread = (data || []).filter((m) => !m.read).length;

  return (
    <>
      <PageHeader title="Messages" description="Enquiries sent from the contact forms on the website." />
      <div className="card inbox">
        <div className="inbox-list">
          <div className="table-toolbar">
            <div className="tabs">
              <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
              <button className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Unread {unread > 0 && <span className="badge">{unread}</span>}</button>
            </div>
            <div className="search">
              <Search size={16} />
              <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          {loading && !data ? (
            <Spinner />
          ) : list.length === 0 ? (
            <div className="empty">
              <InboxIcon size={32} />
              <p>{q || filter !== 'all' ? 'No matching messages.' : 'No messages yet. Messages sent through the website appear here.'}</p>
            </div>
          ) : (
            <ul className="msg-list">
              {list.map((m) => (
                <li key={m.id} className={`${m.read ? '' : 'unread'} ${selected === m.id ? 'active' : ''}`} onClick={() => open(m)}>
                  <div className="msg-top">
                    <strong>{m.name}</strong>
                    <span className="muted small">{formatDate(m.createdAt)}</span>
                  </div>
                  <div className="msg-subject">{m.subject || m.source || 'Website enquiry'}</div>
                  <div className="msg-snippet">{m.message}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="inbox-detail">
          {!current ? (
            <div className="empty">
              <Mail size={32} />
              <p>Select a message to read it.</p>
            </div>
          ) : (
            <div className="msg-detail">
              <div className="msg-detail-head">
                <div>
                  <h2>{current.subject || 'Website enquiry'}</h2>
                  <p className="muted small">
                    {formatDate(current.createdAt)} · via {current.source || 'website'}
                  </p>
                </div>
                <div className="row-actions">
                  <button className="icon-btn" title={current.read ? 'Mark as unread' : 'Mark as read'} onClick={() => setRead(current, !current.read)}>
                    {current.read ? <Mail size={17} /> : <MailOpen size={17} />}
                  </button>
                  <button className="icon-btn danger" title="Delete" onClick={() => remove(current)}><Trash2 size={17} /></button>
                </div>
              </div>
              <dl className="msg-meta">
                <dt>Name</dt><dd>{current.name}</dd>
                <dt>Email</dt><dd><a href={`mailto:${current.email}`}>{current.email}</a></dd>
                {current.phone && (<><dt>Phone</dt><dd><a href={`tel:${current.phone}`}>{current.phone}</a></dd></>)}
              </dl>
              <div className="msg-body">{current.message || <em className="muted">No message text.</em>}</div>
              <div className="row-actions">
                <a className="btn btn-primary" href={`mailto:${current.email}?subject=${encodeURIComponent('Re: ' + (current.subject || 'Your enquiry'))}`}>
                  <Reply size={16} /> Reply by email
                </a>
                {current.phone && (
                  <a className="btn btn-secondary" href={`tel:${current.phone}`}><Phone size={16} /> Call</a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function Subscribers() {
  const { data, setData, loading, error } = useLoad('/site-api/subscribers');
  const [q, setQ] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  const remove = async (s) => {
    if (!(await confirm({ title: `Remove ${s.email}?`, confirmText: 'Remove' }))) return;
    try {
      await api.del(`/site-api/subscribers/${s.id}`);
      setData((d) => d.filter((x) => x.id !== s.id));
      toast('Subscriber removed');
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const exportCsv = () => {
    const rows = [['Email', 'Subscribed'], ...data.map((s) => [s.email, s.createdAt])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'subscribers.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (error) return <div className="alert alert-error">{error.message}</div>;
  const list = (data || []).filter((s) => !q || s.email.includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Newsletter subscribers" description="People who signed up through the footer newsletter form.">
        <button className="btn btn-secondary" onClick={exportCsv} disabled={!data?.length}>
          <Download size={16} /> Export CSV
        </button>
      </PageHeader>
      <div className="card">
        <div className="table-toolbar">
          <div className="search">
            <Search size={16} />
            <input placeholder="Search email…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <span className="muted small">{data ? `${data.length} total` : ''}</span>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : list.length === 0 ? (
          <div className="empty"><Mail size={32} /><p>No subscribers yet.</p></div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Email</th><th>Subscribed</th><th className="right">Actions</th></tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id}>
                    <td><a href={`mailto:${s.email}`}>{s.email}</a></td>
                    <td className="muted">{formatDate(s.createdAt)}</td>
                    <td className="right">
                      <button className="icon-btn danger" onClick={() => remove(s)} title="Remove"><Trash2 size={16} /></button>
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
