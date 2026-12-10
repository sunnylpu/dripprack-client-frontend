import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStore } from '../../context/StoreContext.jsx';
import { formatCents, convertUsdCentsToInr } from '../../lib/formatters.js';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag, Truck } from 'lucide-react';

export function CartDrawer() {
  const {
    cart,
    itemCount,
    subtotalCents,
    isDrawerOpen,
    closeDrawer,
    updateItem,
    removeItem,
    isUpdating
  } = useCart();
  const { isAuthenticated } = useAuth();
  const { config } = useStore();
  const navigate = useNavigate();

  // Free Shipping Progress Calculation (Synced with Store Settings)
  const currentTotalRupees = convertUsdCentsToInr(subtotalCents);
  const freeShippingThreshold = config?.pricing?.freeShippingThresholdRupees ?? 1999;
  const remainingRupees = Math.max(0, freeShippingThreshold - currentTotalRupees);
  const progressPercent = freeShippingThreshold > 0 ? Math.min(100, Math.round((currentTotalRupees / freeShippingThreshold) * 100)) : 100;

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') closeDrawer();
    }
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const items = cart?.items || [];

  const handleCheckout = () => {
    closeDrawer();
    if (!isAuthenticated) {
      navigate('/account?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const handleViewCart = () => {
    closeDrawer();
    navigate('/cart');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-niksen-black/40 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />

      {/* Slide-over panel */}
      <div className="relative z-10 w-full max-w-md bg-niksen-white text-niksen-black h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="px-6 py-5 border-b border-niksen-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-label tracking-widest font-mono">YOUR BAG</span>
            <span className="text-xxs font-mono text-niksen-muted">({itemCount})</span>
          </div>
          <button
            onClick={closeDrawer}
            className="p-1 -mr-1 hover:opacity-60 transition-opacity"
            aria-label="Close bag"
          >
            <X size={18} />
          </button>
        </div>

        {/* Free Shipping Above ₹1,999 Progress Bar */}
        <div className="bg-neutral-50 px-6 py-3 border-b border-niksen-border space-y-1.5 select-none">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="flex items-center gap-1.5 text-niksen-black font-semibold uppercase">
              <Truck size={12} className="text-[#f00f00]" />
              {remainingRupees === 0 ? (
                <span className="text-emerald-600 font-bold">FREE ALL-INDIA SHIPPING UNLOCKED</span>
              ) : (
                <span>
                  ADD <strong className="text-black font-bold">₹{remainingRupees.toLocaleString('en-IN')}</strong> FOR FREE SHIPPING
                </span>
              )}
            </span>
            <span className="text-neutral-500">{progressPercent}%</span>
          </div>
          <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                remainingRupees === 0 ? 'bg-emerald-500' : 'bg-black'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Auth prompt if not authenticated */}
        {!isAuthenticated && (
          <div className="bg-niksen-light px-6 py-3 border-b border-niksen-border text-xxs tracking-wider uppercase flex items-center justify-between">
            <span className="text-niksen-muted">Sign in to save and sync bag</span>
            <Link
              to="/account"
              onClick={closeDrawer}
              className="font-medium underline hover:text-niksen-black"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Bag Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 divide-y divide-niksen-border">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag size={32} className="text-niksen-muted mb-4 stroke-1" />
              <p className="text-xs uppercase tracking-widest text-niksen-muted mb-2">
                YOUR BAG IS CURRENTLY EMPTY
              </p>
              <p className="text-xxs text-niksen-muted max-w-xs mb-6">
                Explore our curated drops of heavy fleece, knitwear, and architectural outerwear.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="bg-niksen-black text-niksen-white px-6 py-3 text-label tracking-widest hover:bg-niksen-dark transition-colors inline-block"
              >
                DISCOVER COLLECTION
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const product = item.product || {};
              const image = product.images?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
              const productId = product._id || item.productId;
              const unitPrice = item.unitPriceCents || product.priceCents || 0;

              return (
                <div key={item._id || productId} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                  {/* Thumbnail (5:7 ratio) */}
                  <Link
                    to={`/products/${product.slug || productId}`}
                    onClick={closeDrawer}
                    className="w-20 aspect-portrait bg-niksen-border overflow-hidden rounded-micro flex-shrink-0"
                  >
                    <img
                      src={image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Info & Controls */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${product.slug || productId}`}
                          onClick={closeDrawer}
                          className="text-xs font-medium uppercase tracking-wide truncate hover:underline"
                        >
                          {product.name}
                        </Link>
                        <button
                          onClick={() => removeItem(productId)}
                          disabled={isUpdating}
                          className="text-niksen-muted hover:text-niksen-black transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        {item.selectedSize && (
                          <span className="text-[10px] font-mono uppercase bg-niksen-light px-1.5 py-0.5 border border-niksen-border">
                            {item.selectedSize}
                          </span>
                        )}
                        <span className="text-xxs font-mono text-niksen-muted">
                          {formatCents(unitPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Stepper */}
                      <div className="flex items-center border border-niksen-border rounded-micro">
                        <button
                          onClick={() => updateItem(productId, Math.max(1, item.quantity - 1))}
                          disabled={isUpdating || item.quantity <= 1}
                          className="px-2 py-1 text-niksen-muted hover:text-niksen-black disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="px-2 text-xs font-mono select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateItem(productId, item.quantity + 1)}
                          disabled={isUpdating}
                          className="px-2 py-1 text-niksen-muted hover:text-niksen-black disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      <span className="text-xs font-mono font-medium">
                        {formatCents(item.lineTotalCents || unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary & CTAs */}
        {items.length > 0 && (
          <div className="p-6 border-t border-niksen-border bg-niksen-light/50 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs tracking-wider uppercase font-medium">
                <span>SUBTOTAL</span>
                <span className="font-mono text-sm">{formatCents(subtotalCents)}</span>
              </div>
              <p className="text-xxs text-niksen-muted">
                {remainingRupees === 0
                  ? 'Taxes calculated at checkout. Complimentary express shipping unlocked!'
                  : `Add ₹${remainingRupees.toLocaleString('en-IN')} more for free shipping, or calculate at checkout.`}
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleCheckout}
                disabled={isUpdating}
                className="w-full bg-niksen-black text-niksen-white py-3.5 px-4 text-label tracking-widest hover:bg-niksen-dark transition-colors flex items-center justify-center gap-2 group disabled:opacity-60"
              >
                <span>PROCEED TO CHECKOUT</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={handleViewCart}
                className="w-full border border-niksen-border bg-niksen-white py-2.5 px-4 text-label tracking-widest hover:bg-niksen-light transition-colors text-center"
              >
                VIEW FULL BAG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
