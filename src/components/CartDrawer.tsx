import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { inr } from '../lib/format';
import { isProduct } from '../types';
import { Drawer, PanelHeader } from './Drawer';
import { ItemImage } from './ItemImage';
import { QuantityStepper } from './QuantityStepper';

export function CartDrawer() {
  const { panel, setPanel, lines, total, setQty, removeLine, setOrderOpen } = useShop();
  const close = () => setPanel(null);
  return (
    <Drawer open={panel === 'cart'} onClose={close} label="Shopping bag">
      <PanelHeader title="Your Bag" onClose={close} />
      <div className="flex-1 overflow-y-auto px-6">
        {lines.length === 0 ? (
          <div className="px-2 py-16 text-center text-muted">
            <h3 className="mb-2 text-3xl text-maroon-d">Your bag is empty</h3>
            <p>Add a saree you love and it will appear here.</p>
            <Link to="/shop" onClick={close} className="btn btn-primary mt-5">Start Shopping</Link>
          </div>
        ) : (
          lines.map(({ key, item, q, size }) => (
            <div key={key} className="grid grid-cols-[76px_1fr_auto] items-start gap-3.5 border-b border-ink/15 py-4">
              <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-sand"><ItemImage item={item} /></div>
              <div>
                <h3 className="font-sans text-[.98rem] font-medium leading-snug">
                  {isProduct(item) ? <Link to={`/product/${item.id}`} onClick={close} className="hover:text-maroon">{item.name}</Link> : item.name}
                </h3>
                <div className="mb-2.5 mt-0.5 text-sm text-muted">{inr(item.price)} each{size ? ` · Size ${size}` : ''}</div>
                <QuantityStepper small value={q} onChange={(n) => setQty(key, n)} label={`Quantity for ${item.name}`} />
              </div>
              <div className="text-right">
                <div className="font-medium text-maroon">{inr(item.price * q)}</div>
                <button type="button" onClick={() => removeLine(key)} aria-label={`Remove ${item.name}`} className="mt-2 inline-flex items-center gap-1 text-xs text-muted underline underline-offset-2 hover:text-maroon">
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {lines.length > 0 && (
        <footer className="grid gap-3 border-t border-ink/15 bg-white px-6 py-5">
          <div className="flex items-baseline justify-between text-lg">
            <span>Subtotal</span>
            <b className="font-serif text-2xl text-maroon">{inr(total)}</b>
          </div>
          <button type="button" className="btn btn-primary w-full" onClick={() => { setPanel(null); setOrderOpen(true); }}>Review Order</button>
          <p className="m-0 text-xs text-muted">Online payment is not set up. Review your order, then call the store to confirm.</p>
        </footer>
      )}
    </Drawer>
  );
}
