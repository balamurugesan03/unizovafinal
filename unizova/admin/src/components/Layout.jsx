import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Settings, Menu as MenuIcon, Home, Info, Factory, Phone, Layers, MessageSquareQuote, Building2,
  Briefcase, Inbox, Mail, Image, Star, LogOut, ExternalLink, UserCircle, PanelLeftClose, PanelLeft,
} from 'lucide-react';
import { useAuth } from '../lib/app';
import { api, SITE_URL } from '../lib/api';

const NAV = [
  { group: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    group: 'Pages',
    items: [
      { to: '/content/home', label: 'Home', icon: Home },
      { to: '/content/about', label: 'About', icon: Info },
      { to: '/collections/services', label: 'Service pages', icon: Layers },
      { to: '/content/industriesPage', label: 'Industries page', icon: Factory },
      { to: '/content/contactPage', label: 'Contact page', icon: Phone },
    ],
  },
  {
    group: 'Content',
    items: [
      { to: '/collections/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { to: '/content/reviews', label: 'Reviews block', icon: Star },
      { to: '/collections/clients', label: 'Client logos', icon: Building2 },
      { to: '/collections/industries', label: 'Industries', icon: Briefcase },
      { to: '/media', label: 'Media library', icon: Image },
    ],
  },
  {
    group: 'Inbox',
    items: [
      { to: '/messages', label: 'Messages', icon: Inbox, badge: 'unread' },
      { to: '/subscribers', label: 'Subscribers', icon: Mail },
    ],
  },
  {
    group: 'Settings',
    items: [
      { to: '/content/settings', label: 'Site settings', icon: Settings },
      { to: '/content/navigation', label: 'Menus', icon: MenuIcon },
      { to: '/account', label: 'Account', icon: UserCircle },
    ],
  },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebar') === 'collapsed');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setMobileOpen(false);
    api.get('/site-api/stats').then((s) => setUnread(s.unread)).catch(() => {});
  }, [pathname]);

  useEffect(() => localStorage.setItem('sidebar', collapsed ? 'collapsed' : 'open'), [collapsed]);

  const initials = (user?.name || user?.username || 'A').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" />
          <div className="brand-text">
            <strong>Unizova</strong>
            <span>Admin panel</span>
          </div>
        </div>
        <nav className="side-nav">
          {NAV.map((g) => (
            <div key={g.group} className="side-group">
              <div className="side-group-title">{g.group}</div>
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className="side-link" title={it.label}>
                  <it.icon size={18} />
                  <span className="side-label">{it.label}</span>
                  {it.badge === 'unread' && unread > 0 && <span className="badge">{unread}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <a className="side-link view-site" href={SITE_URL} target="_blank" rel="noreferrer" title="View website">
          <ExternalLink size={18} />
          <span className="side-label">View website</span>
        </a>
      </aside>
      <div className="backdrop" onClick={() => setMobileOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn desktop-only" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
            {collapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
          </button>
          <button className="icon-btn mobile-only" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <MenuIcon size={20} />
          </button>
          <div className="topbar-spacer" />
          <a className="btn btn-ghost btn-sm" href={SITE_URL} target="_blank" rel="noreferrer">
            <ExternalLink size={15} /> View site
          </a>
          <div className="user-chip" onClick={() => nav('/account')}>
            <span className="avatar">{initials}</span>
            <span className="user-name">{user?.name || user?.username}</span>
          </div>
          <button className="icon-btn" onClick={logout} title="Sign out" aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, children, back }) {
  const nav = useNavigate();
  return (
    <div className="page-header">
      <div>
        {back && (
          <button className="back-link" onClick={() => nav(back.to)}>
            ← {back.label}
          </button>
        )}
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-desc">{description}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap">
      <span className="spinner" /> {label}
    </div>
  );
}
