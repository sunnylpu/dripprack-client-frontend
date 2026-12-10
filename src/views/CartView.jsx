import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatCents, convertUsdCentsToInr } from '../lib/formatters.js';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';

export function CartView() {
  const { cart, itemCount, subtotalCents, updateItem, removeItem, isUpdating } = useCart();
  const { config } = useStore();
  const freeThreshold = config?.pricing?.freeShippingThresholdRupees ?? 1999;
  const flatShipping = config?.pricing?.flatShippingFeeRupees ?? 149;
  const subtotalRupees = convertUsdCentsToInr(subtotalCents);
  const qualifiesFreeShipping = subtotalRupees >= freeThreshold || subtotalRupees === 0;
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const items = cart?.items || [];

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/account?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-20 space-y-12">
      {/* Header */}
      <div className="border-b border-niksen-border pb-6 flex items-baseline justify-between">
        <div>
          <span className="text-label text-niksen-muted tracking-widest block mb-1">
            SHOPPING BAG
          </span>
          <h1 className="font-serif text-3xl md:text-4xl uppercase tracking-tight font-normal">
            YOUR SELECTION ({itemCount})
          </h1>
        </div>
        <Link
          to="/shop"
          className="text-label tracking-widest text-niksen-muted hover:text-niksen-black uppercase"
        >
          CONTINUE SHOPPING
        </Link>
      </div>

      {!isAuthenticated && (
        <div className="bg-niksen-light p-4 border border-niksen-border rounded-micro flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-wider text-niksen-muted font-sans">
            SIGN IN TO SYNC YOUR BAG ACROSS YOUR DEVICES AND ACCESS SAVED ADDRESSES.
          </p>
          <Link
            to="/account"
            className="text-label tracking-widest bg-niksen-black text-niksen-white px-5 py-2 hover:bg-niksen-dark transition-colors inline-block uppercase text-center rounded-micro flex-shrink-0"
          >
            SIGN IN / REGISTER
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-24 text-center space-y-6 border border-dashed border-niksen-border rounded-micro">
          <ShoppingBag size={36} className="mx-auto text-niksen-muted stroke-1" />
          <div className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider">
              YOUR BAG IS CURRENTLY EMPTY
            </h2>
            <p className="text-xs text-niksen-muted max-w-sm mx-auto">
              Silhouettes added to your bag will be held here. Explore our latest arrivals or seasonal archives.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-niksen-black text-niksen-white px-8 py-3.5 text-label tracking-widest hover:bg-niksen-dark transition-colors uppercase rounded-micro"
          >
            <span>EXPLORE CATALOG</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Items List (8 cols) */}
          <div className="lg:col-span-8 divide-y divide-niksen-border border-y border-niksen-border">
            {items.map((item) => {
              const product = item.product || {};
              const image = product.images?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
              const productId = product._id || item.productId;
              const unitPrice = item.unitPriceCents || product.priceCents || 0;

              return (
                <div key={item._id || productId} className="py-6 flex gap-6">
                  {/* Image */}
                  <Link
                    to={`/products/${product.slug || productId}`}
                    className="w-24 sm:w-32 aspect-portrait bg-niksen-border overflow-hidden rounded-micro flex-shrink-0"
                  >
                    <img
                      src={image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xxs uppercase tracking-widest text-niksen-muted">
                            {product.category?.name || product.subtitle || 'GARMENT'}
                          </p>
                          <Link
                            to={`/products/${product.slug || productId}`}
                            className="text-sm font-medium uppercase tracking-wider hover:underline"
                          >
                            {product.name}
                          </Link>
                        </div>
                        <button
                          onClick={() => removeItem(productId)}
                          disabled={isUpdating}
                          className="text-niksen-muted hover:text-niksen-black p-1 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        {item.selectedSize && (
                          <span className="text-xxs font-mono uppercase bg-niksen-light px-2 py-0.5 border border-niksen-border rounded-micro">
                            {item.selectedSize}
                          </span>
                        )}
                        <span className="text-xs font-mono text-niksen-muted">
                          {formatCents(unitPrice)} each
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      {/* Stepper */}
                      <div className="flex items-center border border-niksen-border rounded-micro">
                        <button
                          onClick={() => updateItem(productId, Math.max(1, item.quantity - 1))}
                          disabled={isUpdating || item.quantity <= 1}
                          className="px-3 py-1.5 text-niksen-muted hover:text-niksen-black disabled:opacity-30"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-3 text-xs font-mono select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateItem(productId, item.quantity + 1)}
                          disabled={isUpdating}
                          className="px-3 py-1.5 text-niksen-muted hover:text-niksen-black disabled:opacity-30"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Total */}
                      <span className="text-sm font-mono font-medium">
                        {formatCents(item.lineTotalCents || unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary (4 cols) */}
          <div className="lg:col-span-4 bg-niksen-light p-6 md:p-8 rounded-micro border border-niksen-border space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider pb-3 border-b border-niksen-border">
              ORDER SUMMARY
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-niksen-muted uppercase tracking-wider">SUBTOTAL</span>
                <span className="font-mono">{formatCents(subtotalCents)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-niksen-muted uppercase tracking-wider">ESTIMATED SHIPPING</span>
                <span className="font-mono text-niksen-black uppercase">
                  {qualifiesFreeShipping ? 'COMPLIMENTARY' : `₹${Number(flatShipping).toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-niksen-muted uppercase tracking-wider">CUSTOMS &amp; TAXES</span>
                <span className="font-mono text-niksen-black uppercase">INCLUDED</span>
              </div>

              <div className="pt-4 border-t border-niksen-border flex justify-between text-sm font-medium">
                <span className="uppercase tracking-wider">ESTIMATED TOTAL</span>
                <span className="font-mono">
                  {qualifiesFreeShipping
                    ? formatCents(subtotalCents)
                    : `₹${(subtotalRupees + Number(flatShipping)).toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={isUpdating}
              className="w-full bg-niksen-black text-niksen-white py-4 text-label tracking-widest hover:bg-niksen-dark transition-colors uppercase rounded-micro flex items-center justify-center gap-2 group"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="pt-2 border-t border-niksen-border flex items-center gap-2 text-xxs font-mono text-niksen-muted">
              <ShieldCheck size={14} className="text-niksen-black flex-shrink-0" />
              <span>EXPRESS INDIA SHIPPING (FREE ABOVE ₹1,999) &bull; COD &bull; 7-DAY RETURNS</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
