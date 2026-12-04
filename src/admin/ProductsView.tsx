import { useState, type ReactNode } from 'react';
import { EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { BASE_PRODUCTS, PRODUCT_BY_ID } from '../data/products';
import { Artwork } from '../components/ItemImage';
import { inr } from '../lib/format';
import { photo } from '../lib/photos';
import type { CustomProduct, ProductEdit } from '../lib/content';
import type { CategoryId, Product, View } from '../types';
import { useAdmin } from './state';
import { Card, Label, PageTitle, SlotCard, btnDanger, btnGhost, btnPrimary, field } from './ui';

const VIEWS: { id: View; label: string }[] = [
  { id: 'front', label: 'Front' }, { id: 'back', label: 'Back' }, { id: 'drape', label: 'Draped' }, { id: 'detail', label: 'Border detail' },
];

function Thumb({ product }: { product: Product }) {
  const src = photo(`${product.id}-front`);
  return (
    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md bg-sand">
      {src ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Artwork item={product} view="front" />}
    </div>
  );
}

function Slots({ id }: { id: string }) {
  const p = PRODUCT_BY_ID[id];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {VIEWS.map((v) => (
        <SlotCard key={v.id} slot={{ key: `${id}-${v.id}`, label: `${v.label} view`, kind: 'image', aspect: 'portrait' }}
          fallback={p ? <Artwork item={p} view={v.id} /> : undefined} />
      ))}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/50 p-3 sm:p-8">
      <div className="w-full max-w-3xl rounded-2xl bg-ivory p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-maroon-d">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function BuiltinEditor({ id, onClose }: { id: string; onClose: () => void }) {
  const { draft, update } = useAdmin();
  const base = BASE_PRODUCTS.find((b) => b.id === id)!;
  const e = draft.edits[id] ?? {};
  const set = (patch: Partial<ProductEdit>) => update((d) => {
    const next = { ...(d.edits[id] ?? {}), ...patch } as Record<string, unknown>;
    Object.keys(next).forEach((k) => { if (next[k] === '' || next[k] === undefined || next[k] === false) delete next[k]; });
    const edits = { ...d.edits };
    if (Object.keys(next).length) edits[id] = next as ProductEdit; else delete edits[id];
    return { ...d, edits };
  });
  return (
    <Modal title={`Edit ${e.name ?? base.name}`} onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Label text="Name"><input className={field} value={e.name ?? base.name} maxLength={90} onChange={(ev) => set({ name: ev.target.value })} /></Label>
        <Label text="Price (₹)"><input className={field} type="number" min={1} value={e.price ?? base.price} onChange={(ev) => set({ price: Number(ev.target.value) || undefined })} /></Label>
        <Label text="Original price / MRP (₹)" hint="Optional. Shown struck through with a discount tag when higher than the price."><input className={field} type="number" min={0} value={e.mrp ?? base.mrp ?? ''} onChange={(ev) => set({ mrp: Number(ev.target.value) || undefined })} /></Label>
        <Label text="Visibility"><label className="flex min-h-[44px] items-center gap-2.5"><input type="checkbox" checked={!!e.hidden} onChange={(ev) => set({ hidden: ev.target.checked })} className="h-4 w-4 accent-[#5b1428]" /> Hide from shop, rack and bridal</label></Label>
        <div className="sm:col-span-2"><Label text="Description"><textarea className={field} rows={3} maxLength={600} value={e.description ?? base.description ?? ''} onChange={(ev) => set({ description: ev.target.value })} /></Label></div>
      </div>
      <h3 className="mb-3 mt-6 font-sans text-xs font-medium uppercase tracking-[.2em] text-gold">Photos</h3>
      <Slots id={id} />
      <div className="mt-6 flex justify-between gap-3">
        <button type="button" className={btnGhost} onClick={() => update((d) => { const edits = { ...d.edits }; delete edits[id]; return { ...d, edits }; })}>Reset text and price</button>
        <button type="button" className={btnPrimary} onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

const blank = (section: 'shop' | 'fletting'): CustomProduct => ({
  id: `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
  section, category: 'silk', name: '', price: 0, fabric: '', colorText: '', description: '', details: '',
  palette: { body: '#8b1a2f', border: '#14503f', zari: '#d9ad4e' },
  added: new Date().toISOString().slice(0, 10), visible: true,
});

function CustomEditor({ initial, isNew, onClose }: { initial: CustomProduct; isNew: boolean; onClose: () => void }) {
  const { update, setImage } = useAdmin();
  const [f, setF] = useState<CustomProduct>(initial);
  const [err, setErr] = useState('');
  const fletting = f.section === 'fletting';
  const set = <K extends keyof CustomProduct>(k: K, v: CustomProduct[K]) => setF((p) => ({ ...p, [k]: v }));
  const cancel = () => {
    if (isNew) VIEWS.forEach((v) => setImage(`${f.id}-${v.id}`, null));
    onClose();
  };
  const save = () => {
    if (!f.name.trim()) return setErr('Please enter a name.');
    if (!(f.price >= 1)) return setErr('Please enter a price.');
    const clean: CustomProduct = { ...f, name: f.name.trim(), mrp: f.mrp && f.mrp > f.price ? f.mrp : undefined };
    update((d) => ({ ...d, products: d.products.some((p) => p.id === clean.id) ? d.products.map((p) => (p.id === clean.id ? clean : p)) : [clean, ...d.products] }));
    onClose();
  };
  return (
    <Modal title={isNew ? (fletting ? 'Add Saree Fletting product' : 'Add product') : `Edit ${initial.name}`} onClose={cancel}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Label text="Name"><input className={field} value={f.name} maxLength={90} onChange={(e) => set('name', e.target.value)} /></Label>
        <Label text="Price (₹)"><input className={field} type="number" min={1} value={f.price || ''} onChange={(e) => set('price', Number(e.target.value))} /></Label>
        <Label text="Original price / MRP (₹)" hint="Optional."><input className={field} type="number" min={0} value={f.mrp ?? ''} onChange={(e) => set('mrp', Number(e.target.value) || undefined)} /></Label>
        <Label text="Fabric"><input className={field} value={f.fabric} maxLength={60} placeholder="e.g. Silk" onChange={(e) => set('fabric', e.target.value)} /></Label>
        {!fletting && (
          <Label text="Category">
            <select className={field} value={f.category} onChange={(e) => set('category', e.target.value as CategoryId)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Label>
        )}
        <Label text={fletting ? 'Details (shown on the card)' : 'Colour description'}>
          <input className={field} value={fletting ? f.details : f.colorText} maxLength={fletting ? 300 : 120}
            placeholder={fletting ? 'e.g. Soft silk, zari border' : 'e.g. Ruby red with a gold border'} onChange={(e) => (fletting ? set('details', e.target.value) : set('colorText', e.target.value))} />
        </Label>
        <div className="sm:col-span-2"><Label text="Description"><textarea className={field} rows={3} maxLength={600} value={f.description} onChange={(e) => set('description', e.target.value)} /></Label></div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-[.72rem] font-medium uppercase tracking-[.14em] text-muted">Artwork colours (used until a photo is uploaded)</span>
          <div className="flex flex-wrap gap-4">
            {(['body', 'border', 'zari'] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm capitalize">
                <input type="color" aria-label={`${k} colour`} value={f.palette[k]} onChange={(e) => set('palette', { ...f.palette, [k]: e.target.value })} className="h-9 w-12 cursor-pointer rounded border border-ink/15" /> {k}
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#5b1428]" checked={f.visible} onChange={(e) => set('visible', e.target.checked)} /> Visible on the website</label>
        {!fletting && <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#5b1428]" checked={!!f.bridal} onChange={(e) => set('bridal', e.target.checked)} /> Show in the Bridal Collection</label>}
      </div>
      <h3 className="mb-3 mt-6 font-sans text-xs font-medium uppercase tracking-[.2em] text-gold">Photos</h3>
      <Slots id={f.id} />
      {err && <p role="alert" className="mt-4 text-sm text-red-700">{err}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className={btnGhost} onClick={cancel}>Cancel</button>
        <button type="button" className={btnPrimary} onClick={save}>{isNew ? 'Add product' : 'Save product'}</button>
      </div>
    </Modal>
  );
}

type Editing = { kind: 'builtin'; id: string } | { kind: 'custom'; product: CustomProduct; isNew: boolean } | null;

export function ProductsView({ section }: { section: 'shop' | 'fletting' }) {
  const { draft, update, setImage } = useAdmin();
  const [editing, setEditing] = useState<Editing>(null);
  const fletting = section === 'fletting';
  const custom = draft.products.filter((p) => p.section === section);

  const remove = (c: CustomProduct) => {
    if (!window.confirm(`Delete “${c.name}”? This removes it from the website after you publish.`)) return;
    VIEWS.forEach((v) => setImage(`${c.id}-${v.id}`, null));
    update((d) => ({ ...d, products: d.products.filter((p) => p.id !== c.id) }));
  };

  const Row = ({ p, hidden, onEdit, onDelete }: { p: Product; hidden?: boolean; onEdit: () => void; onDelete?: () => void }) => (
    <li className="flex items-center gap-3 py-3">
      <Thumb product={p} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{p.name}</div>
        <div className="text-sm text-muted">{inr(p.price)}{p.mrp && p.mrp > p.price ? ` · MRP ${inr(p.mrp)}` : ''}</div>
        {hidden && <span className="inline-flex items-center gap-1 text-xs text-gold"><EyeOff size={12} /> Hidden</span>}
      </div>
      <button type="button" aria-label={`Edit ${p.name}`} onClick={onEdit} className={`${btnGhost} !px-3`}><Pencil size={15} /><span className="hidden sm:inline">Edit</span></button>
      {onDelete && <button type="button" aria-label={`Delete ${p.name}`} onClick={onDelete} className={`${btnDanger} !px-3`}><Trash2 size={15} /></button>}
    </li>
  );

  return (
    <>
      <PageTitle
        title={fletting ? 'Saree Fletting' : 'Products'}
        sub={fletting ? 'Add, edit and delete the sarees shown in the Saree Fletting section.' : 'Edit the collection, or add your own sarees. Built-in sample sarees can be edited or hidden.'}
        actions={<button type="button" className={btnPrimary} onClick={() => setEditing({ kind: 'custom', product: blank(section), isNew: true })}><Plus size={16} /> Add {fletting ? 'saree' : 'product'}</button>}
      />
      <Card>
        {custom.length === 0 && fletting && <p className="py-8 text-center text-muted">No Saree Fletting products yet. Add the first one — the section appears on the home page as soon as it is published.</p>}
        <ul className="m-0 list-none divide-y divide-ink/10 p-0">
          {custom.map((c) => {
            const p = PRODUCT_BY_ID[c.id];
            return p ? <Row key={c.id} p={p} hidden={!c.visible} onEdit={() => setEditing({ kind: 'custom', product: c, isNew: false })} onDelete={() => remove(c)} /> : null;
          })}
          {!fletting && BASE_PRODUCTS.map((b) => {
            const p = PRODUCT_BY_ID[b.id];
            return <Row key={b.id} p={p} hidden={!!draft.edits[b.id]?.hidden} onEdit={() => setEditing({ kind: 'builtin', id: b.id })} />;
          })}
        </ul>
      </Card>
      {editing?.kind === 'builtin' && <BuiltinEditor id={editing.id} onClose={() => setEditing(null)} />}
      {editing?.kind === 'custom' && <CustomEditor key={editing.product.id} initial={editing.product} isNew={editing.isNew} onClose={() => setEditing(null)} />}
    </>
  );
}
