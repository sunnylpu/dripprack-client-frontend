import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCents } from '../lib/formatters.js';
import { SizeGuideModal } from '../components/ui/SizeGuideModal.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { Ruler, Loader2, ArrowRight } from 'lucide-react';

export function ProductDetailView() {
  const { slug } = useParams();
  const { addItem, isUpdating } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState('SIZE 1');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('DESCRIPTION');
  const [addingToCart, setAddingToCart] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    api.products.getByIdOrSlug(slug)
      .then((res) => {
        if (!isMounted) return;
        const p = res?.data || null;
        setProduct(p);
        if (Array.isArray(p?.measurementTable) && p.measurementTable.length > 0) {
          setSelectedSize(p.measurementTable[0].size);
        } else if (p?.measurementTable?.rows && Array.isArray(p.measurementTable.rows) && p.measurementTable.rows.length > 0) {
          setSelectedSize(p.measurementTable.rows[0][0]);
        } else {
          setSelectedSize('SIZE 1');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-24 min-h-[70vh] flex items-center justify-center">
        <Loader2 size={22} className="animate-spin text-niksen-black" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-24 min-h-[70vh] flex flex-col items-center justify-center text-center space-y-4">
        <p className="text-xs uppercase tracking-widest text-niksen-muted">
          SILHOUETTE NOT FOUND.
        </p>
        <Link
          to="/shop"
          className="text-[11px] underline uppercase tracking-wider"
        >
          RETURN TO CATALOG
        </Link>
      </div>
    );
  }

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=85'];

  const availableStock = product.stock?.available ?? 0;
  const isOutOfStock = availableStock <= 0;

  // Extract available sizes
  const sizes = Array.isArray(product.measurementTable)
    ? product.measurementTable.map((m) => m.size)
    : (product.measurementTable?.rows && Array.isArray(product.measurementTable.rows) && product.measurementTable.rows.length > 0)
      ? product.measurementTable.rows.map((r) => r[0])
      : ['SIZE 1', 'SIZE 2'];
  const effectiveSize = sizes.includes(selectedSize) ? selectedSize : sizes[0];

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    setAddingToCart(true);
    setFeedbackMsg('');

    try {
      await addItem(product._id, 1, effectiveSize, {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        priceCents: product.priceCents,
        images: product.images
      });
      setFeedbackMsg('ADDED TO BAG');
      setTimeout(() => setFeedbackMsg(''), 2500);
    } catch (err) {
      setFeedbackMsg(err.message || 'COULD NOT ADD ITEM');
    } finally {
      setAddingToCart(false);
    }
  };

  const styledWithItems = product.styledWith || [];
  const relatedItems = product.relatedProducts || [];

  return (
    <div className="w-full px-4 md:px-6 py-6 md:py-10 space-y-20">
      {/* 2-Column Split: Left Sticky Buy Box (~42%), Right Photo Gallery (~58%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
        {/* Left Sticky Buy Box */}
        <div className="lg:col-span-5 lg:sticky lg:top-14 space-y-6">
          {/* Title & Price */}
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-sans uppercase font-medium tracking-normal text-niksen-black">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-3 pt-0.5">
              <span className="text-sm font-mono text-niksen-black">
                {formatCents(product.priceCents)}
              </span>
              <span className="text-[10px] text-niksen-muted">
                or 4 interest-free payments of {formatCents(Math.round(product.priceCents / 4))}
              </span>
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2 pt-2 border-t border-niksen-border">
            <div className="flex items-center justify-between text-[11px] font-sans">
              <span className="uppercase font-medium">SIZE / {selectedSize}</span>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="text-niksen-muted hover:text-niksen-black flex items-center gap-1 uppercase underline underline-offset-2"
              >
                <Ruler size={11} />
                <span>SIZE GUIDE</span>
              </button>
            </div>

            <div className="flex gap-2">
              {sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-4 py-2 text-[11px] font-mono uppercase tracking-wider border rounded-micro transition-colors ${
                    selectedSize === sz
                      ? 'border-niksen-black bg-niksen-black text-niksen-white font-medium'
                      : 'border-niksen-border bg-niksen-white text-niksen-black hover:border-niksen-black'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Add to Cart CTA */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || addingToCart || isUpdating}
              className={`w-full py-3.5 text-[11px] font-medium tracking-wider uppercase rounded-micro transition-colors flex items-center justify-center gap-2 ${
                isOutOfStock
                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                  : 'bg-black text-white hover:bg-neutral-800'
              }`}
            >
              {addingToCart ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>UPDATING BAG...</span>
                </>
              ) : isOutOfStock ? (
                <span>SOLD OUT</span>
              ) : (
                <span>ADD TO BAG &bull; {formatCents(product.priceCents)}</span>
              )}
            </button>

            {feedbackMsg && (
              <p className="text-[10px] font-mono text-center uppercase text-niksen-accent">
                {feedbackMsg}
              </p>
            )}

            <p className="text-[10px] text-niksen-muted text-center pt-1 font-sans">
              Duties &amp; taxes calculated at checkout. No surprises at delivery.
            </p>
          </div>

          {/* Horizontal Tabs: DESCRIPTION, MATERIAL & CARE, SIZING CHART, SHIPPING */}
          <div className="pt-4 border-t border-niksen-border space-y-4">
            <div className="flex items-center gap-4 text-[11px] font-medium uppercase border-b border-niksen-border pb-2">
              {['DESCRIPTION', 'MATERIAL & CARE', 'SIZING CHART', 'SHIPPING'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-1 transition-colors ${
                    activeTab === tab
                      ? 'border-b-2 border-black text-black font-semibold'
                      : 'text-niksen-muted hover:text-black'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Panels */}
            <div className="text-[11px] font-sans leading-relaxed text-niksen-dark min-h-[90px]">
              {activeTab === 'DESCRIPTION' && (
                <div className="space-y-3">
                  <p>{product.description}</p>
                  {product.details?.temperatureRating && (
                    <p className="font-mono text-[10px]">
                      <span className="font-semibold text-black">THERMAL RATING:</span> {product.details.temperatureRating}
                    </p>
                  )}
                  {product.details?.origin && (
                    <p className="font-mono text-[10px]">
                      <span className="font-semibold text-black">ORIGIN:</span> {product.details.origin}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'MATERIAL & CARE' && (
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold">COMPOSITION:</span>{' '}
                    {product.details?.composition || '100% Japanese Looped Cotton (520 GSM).'}
                  </p>
                  <p>
                    <span className="font-semibold">CARE:</span>{' '}
                    {product.details?.careInstructions || product.details?.care || 'Machine wash cold on gentle cycle. Hang dry flat in shade. Do not tumble dry.'}
                  </p>
                </div>
              )}

              {activeTab === 'SIZING CHART' && (
                <div className="space-y-2">
                  <p>
                    Garments are cut in our signature relaxed boxy drape with dropped shoulders.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="underline text-[10px] font-mono text-black font-semibold uppercase"
                  >
                    Open Full Measurement Matrix &rarr;
                  </button>
                </div>
              )}

              {activeTab === 'SHIPPING' && (
                <div className="space-y-1">
                  <p>Complimentary express shipping across India on all orders over ₹1,999. Cash on Delivery available.</p>
                  <p className="text-[10px] text-niksen-muted">
                    Orders dispatch within 24-48 hours via Bluedart / Delhivery Express. 7-day hassle-free returns.
                  </p>
                </div>
              )}
            </div>

            {/* Model Fit Specification */}
            {product.modelSpecs && (
              <div className="bg-neutral-50 p-3 rounded-micro border border-niksen-border text-[10px] font-mono text-niksen-dark space-y-1">
                <span className="font-semibold text-black uppercase block">MODEL SPECIFICATION</span>
                {Array.isArray(product.modelSpecs) && product.modelSpecs.length > 0 ? (
                  product.modelSpecs.map((s, idx) => <div key={idx}>{s}</div>)
                ) : (
                  <div>{String(product.modelSpecs)}</div>
                )}
              </div>
            )}

            {/* "STYLED WITH" Row */}
            {styledWithItems.length > 0 && (
              <div className="pt-4 border-t border-niksen-border space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider block">
                  STYLED WITH
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {styledWithItems.slice(0, 3).map((item) => (
                    <ProductCard key={item._id} product={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Gallery Stack: Alternating 2-Column Pairs */}
        <div className="lg:col-span-7 space-y-3">
          {/* Video Loop (If configured in Admin) */}
          {product.videoUrl && (
            <div className="w-full aspect-[4/5] bg-black overflow-hidden rounded-micro">
              <video
                src={product.videoUrl}
                poster={images[0]}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Main Full-Width First Image */}
          <div className="w-full aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro">
            <img
              src={images[0]}
              alt={`${product.name} — Main View`}
              className="w-full h-full object-cover object-top"
              loading="eager"
            />
          </div>

          {/* Remaining Images in 2-Column Side-by-Side Pairs */}
          {images.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {images.slice(1).map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="w-full aspect-[4/5] bg-niksen-border overflow-hidden rounded-micro"
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} — Detail View ${idx + 2}`}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommendations: "YOU'LL LIKE THESE TOO" */}
      {relatedItems.length > 0 && (
        <section className="border-t border-niksen-border pt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-normal">
              YOU&apos;LL LIKE THESE TOO
            </h2>
            <Link to="/shop" className="text-[11px] uppercase underline">
              VIEW ALL
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {relatedItems.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        measurementTable={product.measurementTable}
        category={product.category?.name || 'Garment'}
      />
    </div>
  );
}