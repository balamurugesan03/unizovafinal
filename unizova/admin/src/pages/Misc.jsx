import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Building2, Eye, EyeOff, Inbox, Layers, Lock, Mail, MessageSquareQuote, Briefcase, Home, Info, Phone, Settings, Menu } from 'lucide-react';
import { api, formatDate } from '../lib/api';
import { useAuth, useLoad, useToast } from '../lib/app';
import { PageHeader, Spinner } from '../components/Layout';

export function Login() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.username, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-art-inner">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" className="login-logo" />
          <h2>Manage your website content</h2>
          <p>Pages, services, testimonials, images and enquiries — all in one place.</p>
        </div>
      </div>
      <div className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <h1>Sign in</h1>
          <p className="muted">Welcome back! Please enter your details.</p>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field">
            <label className="label" htmlFor="u">Username</label>
            <input id="u" className="input" autoFocus autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="p">Password</label>
            <div className="input-group">
              <input id="p" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label="Show password">
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

const QUICK = [
  { to: '/content/home', label: 'Home page', icon: Home },
  { to: '/content/about', label: 'About page', icon: Info },
  { to: '/collections/services', label: 'Service pages', icon: Layers },
  { to: '/content/contactPage', label: 'Contact page', icon: Phone },
  { to: '/content/settings', label: 'Site settings', icon: Settings },
  { to: '/content/navigation', label: 'Menus', icon: Menu },
];

export function Dashboard() {
  const { user } = useAuth();
  const { data } = useLoad('/site-api/stats');
  if (!data) return <Spinner />;
  const stats = [
    { label: 'Service pages', value: data.services, icon: Layers, to: '/collections/services', tone: 'green' },
    { label: 'Unread messages', value: data.unread, sub: `${data.messages} total`, icon: Inbox, to: '/messages', tone: 'blue' },
    { label: 'Subscribers', value: data.subscribers, icon: Mail, to: '/subscribers', tone: 'violet' },
    { label: 'Testimonials', value: data.testimonials, icon: MessageSquareQuote, to: '/collections/testimonials', tone: 'amber' },
    { label: 'Client logos', value: data.clients, icon: Building2, to: '/collections/clients', tone: 'slate' },
    { label: 'Industries', value: data.industries, icon: Briefcase, to: '/collections/industries', tone: 'rose' },
  ];
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHeader title={`${greet}, ${user?.name?.split(' ')[0] || 'Admin'}`} description="Here’s what’s happening with your website." />
      <div className="stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className={`stat tone-${s.tone}`}>
            <div className="stat-icon"><s.icon size={20} /></div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}{s.sub && <span className="muted"> · {s.sub}</span>}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="dash-grid">
        <section className="card">
          <div className="card-head static">
            <h2 className="card-title">Recent messages</h2>
            <Link to="/messages" className="link">View all <ArrowRight size={14} /></Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <div className="empty small"><Inbox size={28} /><p>No messages yet.</p></div>
          ) : (
            <ul className="recent">
              {data.recentMessages.map((m) => (
                <li key={m.id}>
                  <span className="avatar sm">{(m.name || '?')[0].toUpperCase()}</span>
                  <div className="recent-text">
                    <div><strong>{m.name}</strong> {!m.read && <span className="pill">New</span>}</div>
                    <div className="muted small ellipsis">{m.subject || m.message}</div>
                  </div>
                  <span className="muted small nowrap">{formatDate(m.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <div className="card-head static"><h2 className="card-title">Quick edit</h2></div>
          <div className="quick">
            {QUICK.map((q) => (
              <Link key={q.to} to={q.to} className="quick-link">
                <q.icon size={18} />
                <span>{q.label}</span>
                <ArrowRight size={14} className="muted" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export function Account() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || '', username: user?.username || '', currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword !== form.confirm) return toast('New passwords do not match', 'error');
    setBusy(true);
    try {
      const d = await api.post('/site-api/auth/password', form);
      setUser(d.user);
      setForm({ ...form, currentPassword: '', newPassword: '', confirm: '' });
      toast('Account updated');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Account" description="Your profile and sign-in details." />
      <form className="card narrow" onSubmit={submit}>
        <div className="card-head static"><h2 className="card-title">Profile</h2></div>
        <div className="card-body">
          <div className="fields">
            <div className="field half"><label className="label">Display name</label><input className="input" value={form.name} onChange={set('name')} /></div>
            <div className="field half"><label className="label">Username</label><input className="input" value={form.username} onChange={set('username')} /></div>
          </div>
        </div>
        <div className="card-head static"><h2 className="card-title"><Lock size={16} /> Change password</h2></div>
        <div className="card-body">
          <div className="fields">
            <div className="field half"><label className="label">New password</label><input className="input" type="password" autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} placeholder="Leave empty to keep current" /></div>
            <div className="field half"><label className="label">Confirm new password</label><input className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} /></div>
            <div className="field"><label className="label">Current password <span className="req">*</span></label><input className="input" type="password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} required /><p className="help">Required to save any change.</p></div>
          </div>
        </div>
        <div className="card-foot">
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </form>
    </>
  );
}
