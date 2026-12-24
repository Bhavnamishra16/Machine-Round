import React, { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, CircleHelp, Fingerprint, LayoutDashboard, LockKeyhole, LogOut, Mail, MoreHorizontal, Plus, Search, ShieldCheck, Sparkles, Users, X } from 'lucide-react';
import { api, errorMessage, fieldErrors } from './api';
import { useAuth } from './auth';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(values, signup, passwordRequired = true) {
  const errors = {};
  if (signup && !values.name?.trim()) errors.name = 'Please enter your full name.';
  else if (signup && values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';
  if (!values.email?.trim()) errors.email = 'Please enter your email address.';
  else if (!emailPattern.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (passwordRequired && !values.password) errors.password = 'Please enter a password.';
  else if (values.password && values.password.length < 6) errors.password = 'Use at least 6 characters.';
  if (signup && !values.role) errors.role = 'Please choose a role.';
  return errors;
}

function Brand({ inverse = false }) { return <Link className={`brand${inverse ? ' brand-inverse' : ''}`} to={sessionStorage.getItem('clarigo.token') ? '/dashboard' : '/login'}><span className="brand-mark"><span /><span /><span /><span /></span><span>clarigo</span></Link>; }
function RoleBadge({ role }) { return <span className={`role-badge ${role === 'Admin' ? 'admin' : ''}`}><span className="role-dot" />{role}</span>; }
function Field({ label, name, icon: Icon, type = 'text', value, onChange, error, placeholder, autoComplete, children }) {
  return <label className={`field${error ? ' field-error' : ''}`}><span className="field-label">{label}</span><span className="input-wrap">{Icon && <Icon size={17} strokeWidth={1.8} className="input-icon" />}{children || <input name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} />}</span>{error && <span className="error-text" id={`${name}-error`}>{error}</span>}</label>;
}

function AuthLayout({ children, mode }) {
  return <main className="auth-page"><section className="auth-story"><div className="story-top"><Brand inverse /><span className="story-note"><span className="pulse" />A calmer way to work</span></div><div className="story-content"><div className="story-chip"><Sparkles size={14} /> Your workspace, in sync</div><h1>Make room for<br /><em>great work.</em></h1><p>One thoughtful space to bring your people, projects, and best ideas together.</p><div className="story-bottom"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><div className="stars">★★★★★</div><small>Loved by teams who care about the details</small></div></div></div><div className="story-footer"><span>Thoughtful tools. Meaningful work.</span><span>© 2025 Clarigo</span></div></section><section className="auth-main"><div className="auth-top-mobile"><Brand /><span>Secure workspace</span></div><div className="auth-card">{children}</div><div className="auth-support"><span><LockKeyhole size={13} /> Your details are always secure</span><a href="mailto:support@clarigo.app"><CircleHelp size={14} /> Need help?</a></div></section></main>;
}

function AuthForm({ mode }) {
  const signup = mode === 'signup';
  const [values, setValues] = useState({ name: '', email: '', password: '', role: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();
  const set = (key) => (event) => { setValues((v) => ({ ...v, [key]: event.target.value })); setErrors((e) => ({ ...e, [key]: undefined, form: undefined })); };
  const submit = async (event) => {
    event.preventDefault(); setNotice('');
    const nextErrors = validate(values, signup);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      if (signup) { await api.post('/auth/signup', values); navigate('/login', { replace: true, state: { welcome: 'Your account is ready. Sign in to get started.' } }); }
      else { const { data } = await api.post('/auth/login', { email: values.email.trim(), password: values.password }); auth.login(data); navigate('/dashboard', { replace: true }); }
    } catch (error) { setErrors(fieldErrors(error)); setNotice(errorMessage(error)); }
    finally { setBusy(false); }
  };
  const location = useLocation();
  useEffect(() => { if (!signup && location.state?.welcome) setNotice(location.state.welcome); }, [signup, location.state]);
  return <AuthLayout mode={mode}><div className="form-kicker"><span className="kicker-icon">{signup ? <Users size={17} /> : <Fingerprint size={17} />}</span>{signup ? 'A good place to begin' : 'Welcome back'}</div><h2>{signup ? 'Create your account' : 'Sign in to Clarigo'}</h2><p className="form-subtitle">{signup ? 'Set up your workspace in just a moment.' : 'Your people and projects are right where you left them.'}</p>{notice && <div className={`notice${errors.form ? ' notice-error' : ''}`} role="status">{notice}</div>}<form className="auth-form" onSubmit={submit} noValidate>{signup && <Field label="Full name" name="name" icon={Users} value={values.name} onChange={set('name')} error={errors.name} placeholder="e.g. Jordan Lee" autoComplete="name" />}<Field label="Work email" name="email" icon={Mail} type="email" value={values.email} onChange={set('email')} error={errors.email} placeholder="you@company.com" autoComplete="email" /><Field label="Password" name="password" icon={LockKeyhole} type="password" value={values.password} onChange={set('password')} error={errors.password} placeholder="At least 6 characters" autoComplete={signup ? 'new-password' : 'current-password'} />{signup && <Field label="Your role" name="role" icon={ShieldCheck} error={errors.role}><span className="select-wrap"><select name="role" value={values.role} onChange={set('role')} aria-invalid={Boolean(errors.role)}><option value="" disabled>Select your role</option><option value="User">User</option><option value="Admin">Admin</option></select><ChevronDown size={16} /></span></Field>}<button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? <span className="spinner" /> : signup ? 'Create account' : 'Sign in'}{!busy && <ArrowRight size={17} />}</button></form><div className="form-switch">{signup ? 'Already have an account?' : 'New to Clarigo?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create an account'}</Link></div></AuthLayout>;
}

function Header() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <header className="app-header"><Brand /><nav className="header-nav"><Link className="nav-item nav-active" to="/dashboard"><LayoutDashboard size={16} />Workspace</Link>{user?.role === 'Admin' && <span className="nav-item"><Users size={16} />People</span>}</nav><div className="header-user"><span className="header-avatar">{user?.name?.charAt(0)?.toUpperCase()}</span><span className="header-identity"><strong>{user?.name}</strong><span>{user?.email}</span></span><RoleBadge role={user?.role} /><button className="icon-button logout-button" title="Sign out" aria-label="Sign out" onClick={() => { logout(); navigate('/login', { replace: true }); }}><LogOut size={17} /></button></div></header>;
}
function AppShell({ children }) { return <div className="app-shell"><Header /><main className="workspace">{children}</main><footer className="app-footer"><span>© 2025 Clarigo</span><span>Built for work that matters <span className="footer-heart">♥</span></span><a href="mailto:support@clarigo.app">Help & support</a></footer></div>; }
function Guard({ children, admin = false, guest = false }) {
  const { user, checking } = useAuth(); const location = useLocation();
  if (checking) return <div className="loading-page"><span className="spinner spinner-dark" />Checking your session…</div>;
  if (guest) return user ? <Navigate to="/dashboard" replace /> : children;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && user.role !== 'Admin') return <Navigate to="/dashboard" replace />;
  return children;
}
function PageHeading({ eyebrow, title, subtitle, action }) { return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>; }

function UserDashboard() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <><PageHeading eyebrow="YOUR SPACE" title={`Good to see you, ${user?.name?.split(' ')[0]}.`} subtitle="Your workspace is ready when you are." /><section className="welcome-card"><div className="welcome-art"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-center"><span className="brand-mark"><span /><span /><span /><span /></span></div><div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✳</div><div className="art-spark spark-three">✧</div></div><div className="welcome-copy"><span className="welcome-overline"><span className="pulse pulse-dark" /> YOUR WORKSPACE</span><h2>A little space to<br />do your best work.</h2><p>Hi {user?.name?.split(' ')[0]}, this is your corner of Clarigo. Your account is all set up and ready for what’s next.</p><div className="welcome-role"><span className="mini-icon"><ShieldCheck size={16} /></span><span><small>YOUR ACCOUNT ROLE</small><RoleBadge role={user?.role} /></span></div><button className="button button-soft" onClick={() => { logout(); navigate('/login', { replace: true }); }}>Sign out of your account <LogOut size={15} /></button></div></section><div className="quiet-note"><span className="quiet-icon"><Sparkles size={15} /></span><span><strong>Good things take focus.</strong> Your workspace is ready for you whenever inspiration strikes.</span></div></>;
}

function UserModal({ initial, onClose, onSaved }) {
  const editing = Boolean(initial); const [values, setValues] = useState({ name: initial?.name || '', email: initial?.email || '', password: '', role: initial?.role || 'User' });
  const [errors, setErrors] = useState({}); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { const key = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', key); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; }; }, [onClose]);
  const set = (key) => (event) => { setValues((v) => ({ ...v, [key]: event.target.value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  const submit = async (e) => { e.preventDefault(); const next = validate(values, true, !editing); setErrors(next); if (Object.keys(next).length) return; setBusy(true); setNotice(''); try { const payload = { name: values.name.trim(), email: values.email.trim(), role: values.role }; if (values.password) payload.password = values.password; if (editing) await api.patch(`/users/${initial.id}`, payload); else await api.post('/users', payload); onSaved(); onClose(); } catch (error) { setErrors(fieldErrors(error)); setNotice(errorMessage(error)); } finally { setBusy(false); } };
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="user-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><div><div className="eyebrow">PEOPLE & ACCESS</div><h2 id="modal-title">{editing ? 'Edit team member' : 'Add a team member'}</h2><p>{editing ? 'Update their details and workspace access.' : 'Invite someone new into your workspace.'}</p></div><button className="icon-button modal-close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div><form className="modal-form" onSubmit={submit} noValidate>{notice && <div className="notice notice-error">{notice}</div>}<Field label="Full name" name="name" value={values.name} onChange={set('name')} error={errors.name} placeholder="e.g. Jordan Lee" autoComplete="name" /><Field label="Email address" name="email" type="email" value={values.email} onChange={set('email')} error={errors.email} placeholder="jordan@company.com" autoComplete="email" /><Field label={editing ? 'New password (optional)' : 'Temporary password'} name="password" type="password" value={values.password} onChange={set('password')} error={errors.password} placeholder={editing ? 'Leave blank to keep current password' : 'At least 6 characters'} autoComplete="new-password" /><Field label="Workspace role" name="role" error={errors.role}><span className="select-wrap"><select value={values.role} onChange={set('role')} aria-invalid={Boolean(errors.role)}><option value="User">User</option><option value="Admin">Admin</option></select><ChevronDown size={16} /></span></Field><div className="modal-actions"><button className="button button-ghost" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={busy}>{busy ? <span className="spinner" /> : editing ? 'Save changes' : <><Plus size={16} /> Add team member</>}</button></div></form></section></div>;
}

function AdminDashboard() {
  const [users, setUsers] = useState([]); const [busy, setBusy] = useState(true); const [search, setSearch] = useState(''); const [modal, setModal] = useState(null); const [toast, setToast] = useState(''); const [menu, setMenu] = useState(null); const { user } = useAuth();
  const load = async () => { setBusy(true); try { const { data } = await api.get('/users'); setUsers(data.users); } catch (error) { setToast(errorMessage(error)); } finally { setBusy(false); } };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 3500); return () => clearTimeout(id); }, [toast]);
  const filtered = users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  const remove = async (person) => { setMenu(null); if (!window.confirm(`Delete ${person.name}’s account? This cannot be undone.`)) return; try { await api.delete(`/users/${person.id}`); setUsers((current) => current.filter((u) => u.id !== person.id)); setToast(`${person.name} was removed.`); } catch (error) { setToast(errorMessage(error)); } };
  return <><PageHeading eyebrow="WORKSPACE ADMIN" title="People & access" subtitle="The people behind your best work, all in one place." action={<button className="button button-primary add-user-button" onClick={() => setModal({})}><Plus size={17} /> Add a person</button>} /><section className="panel"><div className="panel-header"><div className="panel-title"><span className="panel-title-icon"><Users size={17} /></span><div><h2>Team members</h2><p>Manage your workspace people and their access.</p></div></div><span className="member-count">{users.length} {users.length === 1 ? 'person' : 'people'}</span></div><div className="table-toolbar"><label className="search-box"><Search size={16} /><input aria-label="Search team members" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>⌘ K</kbd></label><button className="filter-button" onClick={() => setSearch('')}>All roles <ChevronDown size={15} /></button></div><div className="table-scroll"><table><thead><tr><th>PERSON</th><th>ROLE</th><th>ADDED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{busy ? <tr><td colSpan="4" className="table-empty"><span className="spinner spinner-dark" /> Loading your team…</td></tr> : filtered.length ? filtered.map((person, index) => <tr key={person.id}><td><div className="person-cell"><span className={`person-avatar avatar-${index % 5}`}>{person.name.charAt(0).toUpperCase()}</span><span><strong>{person.name}{person.id === user?.id && <span className="you-tag">YOU</span>}</strong><small>{person.email}</small></span></div></td><td><RoleBadge role={person.role} /></td><td className="date-cell">Recently</td><td className="actions-cell"><div className="action-wrap"><button className="icon-button row-menu-button" title={`Actions for ${person.name}`} aria-label={`Actions for ${person.name}`} onClick={() => setMenu(menu === person.id ? null : person.id)}><MoreHorizontal size={19} /></button>{menu === person.id && <div className="row-menu"><button onClick={() => { setModal(person); setMenu(null); }}>Edit details</button><button className="danger-text" disabled={person.id === user?.id} onClick={() => remove(person)}>Delete person</button></div>}</div></td></tr>) : <tr><td colSpan="4" className="table-empty">{search ? 'No team members match that search.' : 'No team members yet. Add your first person above.'}</td></tr>}</tbody></table></div><div className="table-foot"><span>Showing <strong>{filtered.length}</strong> of <strong>{users.length}</strong> team members</span><span><span className="secure-dot" /> All account details are secure</span></div></section><div className="admin-note"><span className="note-icon"><ShieldCheck size={16} /></span><span><strong>Access is in your hands.</strong> Only workspace admins can change roles or remove team members.</span></div>{modal && <UserModal initial={modal.id ? modal : null} onClose={() => setModal(null)} onSaved={() => { load(); setToast(modal.id ? 'Team member updated.' : 'Team member added.'); }} />}{toast && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}</>;
}

export default function App() {
  const { checking } = useAuth();
  if (checking) return <div className="loading-page"><span className="spinner spinner-dark" />Checking your session…</div>;
  return <Routes><Route path="/login" element={<Guard guest><AuthForm mode="login" /></Guard>} /><Route path="/signup" element={<Guard guest><AuthForm mode="signup" /></Guard>} /><Route path="/dashboard" element={<Guard><AppShell>{sessionStorage.getItem('clarigo.role') === 'Admin' ? <AdminDashboard /> : <UserDashboard />}</AppShell></Guard>} /><Route path="/admin" element={<Guard admin><Navigate to="/dashboard" replace /></Guard>} /><Route path="/" element={<Navigate to={sessionStorage.getItem('clarigo.token') ? '/dashboard' : '/login'} replace />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}
