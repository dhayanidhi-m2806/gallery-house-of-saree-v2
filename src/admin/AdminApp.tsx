import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Eye, FileText, Gem, Image as ImageIcon, LayoutDashboard, LogOut, Package, Settings, Upload } from 'lucide-react';
import { FLETTING, PRODUCTS } from '../data/products';
import { STORE } from '../data/store';
import { api, ApiError, type AdminState } from './api';
import { pageDefs } from './schema';
import { AdminProvider, useAdmin } from './state';
import { Card, Label, PageTitle, SlotCard, btnGhost, btnPrimary, field } from './ui';
import { ProductsView } from './ProductsView';

/* ---------------- login ---------------- */
function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { await api.login('', pw); onDone(); } catch (x) { setErr(x instanceof Error ? x.message : 'Could not sign in'); }
    setBusy(false);
  };
  return (
    <div className="grid min-h-screen place-items-center bg-maroon-d px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-ivory p-7 shadow-2xl" aria-label="Admin sign in">
        <div className="mb-6 text-center leading-none">
          <b className="block font-serif text-3xl font-semibold tracking-[.3em] text-maroon-d">GALLERY</b>
          <small className="mt-1.5 block text-[.55rem] font-medium tracking-[.42em] text-gold">ADMIN</small>
        </div>
        <div className="grid gap-4">
          <Label text="Admin password"><input className={field} type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} /></Label>
          {false && <Label text="Password"><input className={field} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Label>}
        </div>
        {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
        <button type="submit" disabled={busy || !pw} className={`${btnPrimary} mt-6 w-full`}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="mt-5 text-center text-xs text-muted">Use the password for the admin email configured in Supabase.</p>
      </form>
    </div>
  );
}

/* ---------------- shell ---------------- */
const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pages/home', label: 'Home Page', icon: FileText },
  { to: '/admin/pages/collection', label: 'Saree Collection', icon: ImageIcon },
  { to: '/admin/pages/fletting', label: 'Fletting Page', icon: ImageIcon },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/fletting', label: 'Saree Fletting', icon: Gem },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
] as const;

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never');

function Shell({ onLogout }: { onLogout: () => void }) {
  const { status, dirty, publish, discard, flush, error, clearError } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const label = status === 'saving' ? 'Saving…' : status === 'error' ? 'Not saved' : dirty ? 'Draft saved · not published' : 'Everything is published';

  const doPublish = async () => {
    setBusy(true);
    await publish();
    setBusy(false); setDone(true);
    window.setTimeout(() => setDone(false), 2500);
  };
  const preview = async () => { await flush(); window.open('/?preview=1', '_blank', 'noopener'); };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-ink lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-maroon-d text-[#e8d9c2] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:py-7">
          <div className="leading-none">
            <b className="block font-serif text-2xl font-semibold tracking-[.3em] text-white">GALLERY</b>
            <small className="mt-1 block text-[.5rem] font-medium tracking-[.42em] text-gold">ADMIN PANEL</small>
          </div>
          <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 text-xs uppercase tracking-[.12em] text-gold-l lg:hidden"><LogOut size={15} /> Sign out</button>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:grid lg:gap-1 lg:px-3 lg:pb-0">
          {NAV.map(({ to, label: l, icon: Icon, ...rest }) => (
            <NavLink key={to} to={to} end={'end' in rest} className={({ isActive }) => `flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[.9rem] transition ${isActive ? 'bg-white/12 text-white' : 'hover:bg-white/8'}`}>
              <Icon size={17} strokeWidth={1.6} /> {l}
            </NavLink>
          ))}
        </nav>
        <div className="hidden px-3 py-6 lg:block">
          <a href="/" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[.9rem] hover:bg-white/8"><ExternalLink size={17} strokeWidth={1.6} /> View live website</a>
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[.9rem] hover:bg-white/8"><LogOut size={17} strokeWidth={1.6} /> Sign out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-ivory/95 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2.5 text-sm" role="status" aria-live="polite">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${status === 'error' ? 'bg-red-600' : status === 'saving' ? 'bg-gold' : dirty ? 'bg-gold' : 'bg-emerald-600'}`} />
            {label}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dirty && <button type="button" className={btnGhost} onClick={() => { if (window.confirm('Discard all unpublished changes?')) void discard(); }}>Discard</button>}
            <button type="button" className={btnGhost} onClick={() => void preview()}><Eye size={15} /> Preview</button>
            <button type="button" className={btnPrimary} disabled={busy || !dirty} onClick={() => void doPublish()}><Upload size={15} /> {busy ? 'Publishing…' : done ? 'Published' : 'Publish'}</button>
          </div>
        </header>
        {error && (
          <div role="alert" className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-8">
            <span>{error}</span><button type="button" onClick={clearError} className="underline">Dismiss</button>
          </div>
        )}
        <main className="px-4 py-6 sm:px-8 sm:py-8">
          <Routes>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/pages/:page" element={<PagesView />} />
            <Route path="/admin/products" element={<ProductsView section="shop" />} />
            <Route path="/admin/fletting" element={<ProductsView section="fletting" />} />
            <Route path="/admin/settings" element={<SettingsView />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* ---------------- dashboard ---------------- */
function Dashboard() {
  const { draft, dirty, publishedAt, publish } = useAdmin();
  const slots = pageDefs().flatMap((p) => p.sections).reduce((n, s) => n + s.slots.length, 0);
  const stat = (label: string, value: string | number, to: string) => (
    <Link to={to} className="rounded-2xl border border-ink/10 bg-white p-5 transition hover:border-maroon hover:shadow-lift">
      <div className="font-serif text-4xl text-maroon-d">{value}</div>
      <div className="mt-1 text-[.74rem] uppercase tracking-[.14em] text-muted">{label}</div>
    </Link>
  );
  return (
    <>
      <PageTitle title="Dashboard" sub={`Manage the content of ${STORE.fullName} without touching code.`} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stat('Products in shop', PRODUCTS.length, '/admin/products')}
        {stat('Saree Fletting', FLETTING.length, '/admin/fletting')}
        {stat('Images replaced', Object.keys(draft.images).length, '/admin/pages/home')}
        {stat('Image slots', slots, '/admin/pages/home')}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-serif text-2xl text-maroon-d">Publishing</h2>
          <p className="text-sm text-muted">Last published: {when(publishedAt)}</p>
          <p className="mt-1 text-sm">{dirty ? 'You have changes that are not live yet.' : 'The live website matches your latest changes.'}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} disabled={!dirty} onClick={() => void publish()}>Publish changes</button>
            <a className={btnGhost} href="/?preview=1" target="_blank" rel="noopener noreferrer">Preview draft</a>
          </div>
        </Card>
        <Card>
          <h2 className="mb-2 font-serif text-2xl text-maroon-d">Quick start</h2>
          <ul className="m-0 grid list-none gap-2 p-0 text-sm">
            <li><Link className="text-maroon underline underline-offset-4" to="/admin/pages/home">Replace the hero and section images</Link></li>
            <li><Link className="text-maroon underline underline-offset-4" to="/admin/fletting">Add Saree Fletting products</Link></li>
            <li><Link className="text-maroon underline underline-offset-4" to="/admin/products">Edit prices and product photos</Link></li>
            <li><Link className="text-maroon underline underline-offset-4" to="/admin/settings">Set the Instagram link and WhatsApp number</Link></li>
          </ul>
          {!draft.settings.instagramUrl && <p className="mt-4 rounded-xl bg-cream px-3.5 py-3 text-sm text-muted">The Instagram icon is hidden in the footer until you add the profile link in Settings.</p>}
        </Card>
      </div>
    </>
  );
}

/* ---------------- pages & sections ---------------- */
function PagesView() {
  const { page = 'home' } = useParams();
  const def = pageDefs().find((p) => p.id === page);
  if (!def) return <Navigate to="/admin" replace />;
  return (
    <>
      <PageTitle title={def.title} sub={def.blurb} actions={<a className={btnGhost} href={`${def.path}${def.path.includes('?') ? '&' : '?'}preview=1`} target="_blank" rel="noopener noreferrer"><Eye size={15} /> Preview page</a>} />
      <div className="grid gap-5">
        {def.sections.map((s) => (
          <Card key={s.id}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-maroon-d">{s.title}</h2>
                {s.note && <p className="mt-1 max-w-[70ch] text-sm text-muted">{s.note}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {s.manage && <Link to={s.manage.to} className={btnGhost}>{s.manage.label}</Link>}
                {s.anchor !== undefined && def.path === '/' && <a className={btnGhost} href={`/?preview=1#${s.anchor}`} target="_blank" rel="noopener noreferrer">Preview section</a>}
              </div>
            </div>
            {s.slots.length ? (
              <div className={`grid gap-3 ${s.slots[0].aspect === 'wide' && s.slots.length < 3 ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'}`}>
                {s.slots.map((slot) => <SlotCard key={slot.key} slot={slot} />)}
              </div>
            ) : <p className="text-sm text-muted">No images to manage in this section.</p>}
          </Card>
        ))}
      </div>
    </>
  );
}

/* ---------------- settings ---------------- */
function SettingsView() {
  const { draft, update } = useAdmin();
  const s = draft.settings;
  const set = (patch: Partial<typeof s>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const change = async (e: FormEvent) => {
    e.preventDefault();
    try { await api.password(cur, next); setMsg({ ok: true, text: 'Password changed.' }); setCur(''); setNext(''); }
    catch (x) { setMsg({ ok: false, text: x instanceof Error ? x.message : 'Could not change password' }); }
  };
  return (
    <>
      <PageTitle title="Settings" sub="Contact links and your admin password." />
      <div className="grid max-w-3xl gap-5">
        <Card>
          <h2 className="mb-4 font-serif text-2xl text-maroon-d">Social & WhatsApp</h2>
          <div className="grid gap-4">
            <Label text="Instagram profile link" hint="e.g. https://www.instagram.com/yourshop — leave empty to hide the footer icon.">
              <input className={field} inputMode="url" placeholder="https://www.instagram.com/…" value={s.instagramUrl} onChange={(e) => set({ instagramUrl: e.target.value })} />
            </Label>
            <Label text="WhatsApp number" hint="Country code + number, digits only (India: 91…). Make sure this number uses WhatsApp.">
              <input className={field} inputMode="numeric" value={s.whatsappNumber} onChange={(e) => set({ whatsappNumber: e.target.value })} />
            </Label>
            <Label text="Pre-filled WhatsApp message">
              <input className={field} maxLength={200} value={s.whatsappMessage} onChange={(e) => set({ whatsappMessage: e.target.value })} />
            </Label>
          </div>
          <p className="mt-3 text-xs text-muted">Changes go live when you press Publish. Invalid Instagram links (anything not https://instagram.com/…) are ignored on save.</p>
        </Card>
        <Card>
          <h2 className="mb-4 font-serif text-2xl text-maroon-d">Change password</h2>
          <form onSubmit={change} className="grid gap-4">
            <Label text="Current password"><input className={field} type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></Label>
            <Label text="New password" hint="At least 10 characters."><input className={field} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></Label>
            {msg && <p role="status" className={`text-sm ${msg.ok ? 'text-emerald-700' : 'text-red-700'}`}>{msg.text}</p>}
            <div><button type="submit" className={btnPrimary} disabled={!cur || next.length < 10}>Change password</button></div>
          </form>
        </Card>
      </div>
    </>
  );
}

/* ---------------- gate ---------------- */
export default function AdminApp() {
  const [state, setState] = useState<AdminState | null>(null);
  const [phase, setPhase] = useState<'loading' | 'login' | 'ready' | 'offline'>('loading');
  const navigate = useNavigate();

  const boot = async () => {
    try {
      setState(await api.state());
      setPhase('ready');
    } catch (e) {
      setPhase(e instanceof ApiError && e.status === 401 ? 'login' : 'offline');
    }
  };
  useEffect(() => { document.title = 'Admin — GALLERY'; void boot(); }, []);

  const logout = async () => { await api.logout().catch(() => undefined); window.location.assign('/admin'); };

  if (phase === 'loading') return <div className="grid min-h-screen place-items-center text-muted">Loading…</div>;
  if (phase === 'offline') return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <div><h1 className="font-serif text-3xl text-maroon-d">Admin server not reachable</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">The admin panel needs the GALLERY server. Start it with <code>npm start</code> (see README), then reload.</p>
        <button type="button" className={`${btnPrimary} mt-5`} onClick={() => { setPhase('loading'); void boot(); }}>Try again</button></div>
    </div>
  );
  if (phase === 'login' || !state) return <Login onDone={() => { navigate('/admin', { replace: true }); void boot(); }} />;
  return <AdminProvider initial={state}><Shell onLogout={() => void logout()} /></AdminProvider>;
}
