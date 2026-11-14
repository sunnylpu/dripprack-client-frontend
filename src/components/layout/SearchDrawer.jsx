import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/apiClient.js';
import { formatCents } from '../../lib/formatters.js';
import { Search, X, Loader2, ArrowRight } from 'lucide-react';

export function SearchDrawer({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setResults([]);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.products.list({ q: query.trim(), limit: 6 });
        const items = res?.data?.items || res?.data || [];
        setResults(items);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onClose();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  const handleSelectProduct = (slugOrId) => {
    onClose();
    navigate(`/products/${slugOrId}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Search">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-niksen-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-down search container */}
      <div className="relative z-10 w-full bg-niksen-white border-b border-niksen-border text-niksen-black shadow-xl animate-in slide-in-from-top duration-250">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between pb-4 border-b border-niksen-border">
            <span className="text-label tracking-widest text-niksen-muted">
              CATALOG SEARCH
            </span>
            <button
              onClick={onClose}
              className="text-label flex items-center gap-1 hover:opacity-60 transition-opacity p-2 -mr-2"
              aria-label="Close search"
            >
              <span>CLOSE</span>
              <X size={14} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6">
            <div className="relative flex items-center">
              <Search size={20} className="absolute left-0 text-niksen-muted pointer-events-none" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SEARCH FOR SILHOUETTES, DROPS, MATERIALS..."
                className="w-full bg-transparent pl-8 pr-10 py-3 text-lg md:text-xl font-sans uppercase placeholder:text-niksen-muted placeholder:font-normal border-b border-niksen-black focus:outline-none tracking-wide"
              />
              {loading && (
                <Loader2 size={18} className="absolute right-2 animate-spin text-niksen-muted" />
              )}
            </div>
          </form>

          {/* Search Results Preview */}
          <div className="mt-8">
            {query.trim() && !loading && results.length === 0 && (
              <p className="text-sm text-niksen-muted text-center py-8">
                NO SILHOUETTES FOUND FOR &ldquo;{query}&rdquo;.
              </p>
            )}

            {results.length > 0 && (
              <div>
                <p className="text-label text-niksen-muted tracking-widest mb-4">
                  MATCHING ITEMS ({results.length})
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {results.map((product) => {
                    const mainImage = product.images?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
                    return (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() => handleSelectProduct(product.slug || product._id)}
                        className="group flex items-start gap-3 p-2 text-left hover:bg-niksen-light rounded-micro transition-colors"
                      >
                        <div className="w-16 h-20 bg-niksen-border flex-shrink-0 overflow-hidden rounded-micro">
                          <img
                            src={mainImage}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide truncate group-hover:underline">
                            {product.name}
                          </p>
                          <p className="text-xxs text-niksen-muted tracking-widest uppercase mt-0.5">
                            {product.category?.name || product.subtitle || 'GARMENT'}
                          </p>
                          <p className="text-xs font-mono mt-1 text-niksen-black">
                            {formatCents(product.priceCents)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-4 border-t border-niksen-border flex justify-end">
                  <button
                    onClick={handleSubmit}
                    className="text-label tracking-widest flex items-center gap-1.5 hover:underline"
                  >
                    <span>VIEW ALL RESULTS</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
