import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { ITEM_BY_ID } from '../data/looks';
import { inr } from '../lib/format';
import { isProduct } from '../types';
import { Drawer, PanelHeader } from './Drawer';
import { ItemImage } from './ItemImage';

export function WishDrawer() {
  const { panel, setPanel, wish, toggleWish, addToCart } = useShop();
  const close = () => setPanel(null);
  const items = wish.map((id) => ITEM_BY_ID[id]).filter(Boolean);
  return (
    <Drawer open={panel === 'wish'} onClose={close} label="Wishlist">
      <PanelHeader title="Wishlist" onClose={close} />
      <div className="flex-1 overflow-y-auto px-6">
        {items.length === 0 ? (
          <div className="px-2 py-16 text-center text-muted">
            <h3 className="mb-2 text-3xl text-maroon-d">No saved sarees yet</h3>
            <p>Tap the heart on any saree to save it here.</p>
            <Link to="/shop" onClick={close} className="btn btn-primary mt-5">Browse Sarees</Link>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="grid grid-cols-[76px_1fr_auto] items-start gap-3.5 border-b border-ink/15 py-4">
              <div className="aspect-[3/4] overflow-hidden rounded-[10px] bg-sand"><ItemImage item={item} /></div>
              <div>
                <h3 className="font-sans text-[.98rem] font-medium leading-snug">
                  {isProduct(item) ? <Link to={`/product/${item.id}`} onClick={close} className="hover:text-maroon">{item.name}</Link> : item.name}
                </h3>
                <div className="mb-2.5 mt-0.5 text-sm text-muted">{inr(item.price)}</div>
                <button type="button" onClick={() => addToCart(item.id)} className="btn btn-primary !min-h-[40px] !px-4 !py-2 !text-[.7rem]">Add to Bag</button>
              </div>
              <button type="button" onClick={() => toggleWish(item.id)} aria-label={`Remove ${item.name} from wishlist`} className="text-xs text-muted underline underline-offset-2 hover:text-maroon">Remove</button>
            </div>
          ))
        )}
      </div>
    </Drawer>
  );
}
