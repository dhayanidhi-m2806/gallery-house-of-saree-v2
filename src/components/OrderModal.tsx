import { motion } from 'framer-motion';
import { Copy, Phone, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { STORE } from '../data/store';
import { inr } from '../lib/format';
import { Overlay } from './Drawer';

export function OrderModal() {
  const { orderOpen, setOrderOpen, lines, total, notify } = useShop();
  const close = () => setOrderOpen(false);

  const text =
    `Order enquiry — ${STORE.fullName}\n` +
    lines.map(({ item, q, size }) => `${q} × ${item.name}${size ? ` (size ${size})` : ''} — ${inr(item.price * q)}`).join('\n') +
    `\nTotal: ${inr(total)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify('Order list copied');
    } catch {
      notify('Copy not available — please note the list shown');
    }
  };

  return (
    <Overlay open={orderOpen} onClose={close} label="Review your order" className="grid place-items-center bg-maroon-d/60 p-5">
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ duration: 0.4 }}
        className="relative max-h-[90vh] w-[min(560px,100%)] overflow-y-auto rounded-3xl bg-ivory p-6 sm:p-9">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full hover:bg-cream"><X size={20} /></button>
        <p className="eyebrow">Almost there</p>
        <h2 className="mb-2 text-4xl text-maroon-d">Review Your Order</h2>
        <p className="m-0 text-muted">
          This website does not take online payment. Call the store with your order list to confirm availability and next steps.
        </p>
        <div className="my-4 rounded-xl bg-white p-4 text-[.95rem]">
          {lines.map(({ key, item, q, size }) => (
            <div key={key} className="flex justify-between gap-3 py-1"><span>{q} × {item.name}{size ? ` (size ${size})` : ''}</span><span>{inr(item.price * q)}</span></div>
          ))}
          <div className="mt-2 flex justify-between border-t border-ink/15 pt-2.5 font-semibold text-maroon"><span>Total</span><span>{inr(total)}</span></div>
        </div>
        <div className="grid gap-2.5">
          <a href={`tel:${STORE.phoneTel}`} className="btn btn-primary"><Phone size={16} /> Call {STORE.phoneDisplay}</a>
          <button type="button" onClick={copy} className="btn btn-ghost"><Copy size={16} /> Copy Order List</button>
        </div>
      </motion.div>
    </Overlay>
  );
}
