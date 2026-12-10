import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { useStore } from '../context/StoreContext.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { ViewDensitySwitcher, getGridColsClass } from '../components/ui/ViewDensitySwitcher.jsx';
import { SlidersHorizontal, ArrowLeft } from 'lucide-react';

export function CatalogView() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, collections } = useStore();

  const [collection, setCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [density, setDensity] = useState(4);

  // Filters from query params
  const activeCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = searchParams.get('sortOrder') || 'desc';

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    async function loadCatalog() {
      try {
        if (slug) {
          const KNOWN_CATEGORY_SLUGS = ['jackets', 'hoodies', 'shirts', 't-shirts', 'pants', 'sweatshirts'];
          const isKnownCollection = Array.isArray(collections) && collections.some((c) => c.slug === slug);
          const isKnownCategory =
            KNOWN_CATEGORY_SLUGS.includes(slug) ||
            (Array.isArray(categories) && categories.some((c) => c.slug === slug));

          // Avoid firing a noisy 404 to /collections/detail/:slug when slug is a known category
          if (!isKnownCategory || isKnownCollection) {
            try {
              const colRes = await api.collections.getBySlug(slug);
              if (isMounted && colRes?.data) {
                setCollection(colRes.data);
                setProducts(colRes.data.products || []);
                return;
              }
            } catch {
              // If collection slug not found, fall back to searching products by category
            }
          }

          try {
            const catRes = await api.products.list({ limit: 50, category: slug });
            const items = catRes?.data?.items || catRes?.data || [];
            if (isMounted) {
              const matchedCat = categories?.find((c) => c.slug === slug);
              const displayTitle = matchedCat?.name || slug.replace(/-/g, ' ').toUpperCase();
              setCollection({
                title: displayTitle,
                description:
                  matchedCat?.description ||
                  `Curated pieces in ${displayTitle}. Designed for contemporary streetwear silhouettes.`,
                bannerImageUrl: matchedCat?.bannerImageUrl || null,
                bannerVideoUrl: matchedCat?.bannerVideoUrl || null
              });
              setProducts(items);
            }
          } catch {
            if (isMounted) {
              setProducts([]);
              setCollection(null);
            }
          }
        } else {
          // If viewing standard shop catalog
          setCollection(null);
          const params = {
            limit: 50,
            sortBy,
            sortOrder
          };
          if (searchQuery) params.q = searchQuery;
          if (activeCategory) params.category = activeCategory;
          if (inStockOnly) params.inStock = 'true';

          const res = await api.products.list(params);
          if (isMounted) {
            const items = res?.data?.items || res?.data || [];
            setProducts(items);
          }
        }
      } catch {
        if (isMounted) {
          setProducts([]);
          setCollection(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadCatalog();
    return () => {
      isMounted = false;
    };
  }, [slug, activeCategory, searchQuery, inStockOnly, sortBy, sortOrder]);

  const handleCategoryClick = (catSlug) => {
    const next = new URLSearchParams(searchParams);
    if (!catSlug || catSlug === activeCategory) {
      next.delete('category');
    } else {
      next.set('category', catSlug);
    }
    setSearchParams(next);
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    const next = new URLSearchParams(searchParams);
    if (val === 'price-asc') {
      next.set('sortBy', 'priceCents');
      next.set('sortOrder', 'asc');
    } else if (val === 'price-desc') {
      next.set('sortBy', 'priceCents');
      next.set('sortOrder', 'desc');
    } else {
      next.set('sortBy', 'createdAt');
      next.set('sortOrder', 'desc');
    }
    setSearchParams(next);
  };

  const toggleInStock = () => {
    const next = new URLSearchParams(searchParams);
    if (inStockOnly) {
      next.delete('inStock');
    } else {
      next.set('inStock', 'true');
    }
    setSearchParams(next);
  };

  const currentSortVal =
    sortBy === 'priceCents'
      ? sortOrder === 'asc' ? 'price-asc' : 'price-desc'
      : 'newest';

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16 space-y-10">
      {/* Header Banner */}
      <div className="border-b border-niksen-border pb-8">
        {slug && (
          <Link
            to="/shop"
            className="text-label tracking-widest text-niksen-muted hover:text-niksen-black inline-flex items-center gap-1.5 mb-4"
          >
            <ArrowLeft size={12} />
            <span>BACK TO ALL PRODUCTS</span>
          </Link>
        )}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-label text-niksen-muted tracking-widest block mb-1">
              {collection ? (collection.season || 'SEASONAL ARCHIVE') : 'COLLECTION ARCHIVE'}
            </span>
            <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight font-normal">
              {collection ? collection.title : (searchQuery ? `SEARCH: "${searchQuery}"` : 'ALL SILHOUETTES')}
            </h1>
            {collection?.description && (
              <p className="text-xs md:text-sm text-niksen-muted max-w-2xl mt-2 font-light leading-relaxed">
                {collection.description}
              </p>
            )}
          </div>

          <div className="text-xs font-mono text-niksen-muted select-none">
            {products.length} {products.length === 1 ? 'PIECE' : 'PIECES'} IN ARCHIVE
          </div>
        </div>

        {/* Category Filter Pills (if not viewing a specific collection) */}
        {!slug && (
          <div className="flex flex-wrap items-center gap-2 pt-6">
            <button
              onClick={() => handleCategoryClick('')}
              className={`text-label px-3 py-1.5 rounded-micro border transition-colors ${
                !activeCategory
                  ? 'bg-niksen-black text-niksen-white border-niksen-black'
                  : 'bg-niksen-white text-niksen-black border-niksen-border hover:border-niksen-black'
              }`}
            >
              ALL
            </button>
            {categories.map((cat) => {
              const isActive = activeCategory.toLowerCase() === (cat.slug || cat.name).toLowerCase();
              return (
                <button
                  key={cat._id || cat.slug}
                  onClick={() => handleCategoryClick(cat.slug || cat.name)}
                  className={`text-label px-3 py-1.5 rounded-micro border transition-colors uppercase ${
                    isActive
                      ? 'bg-niksen-black text-niksen-white border-niksen-black'
                      : 'bg-niksen-white text-niksen-black border-niksen-border hover:border-niksen-black'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Control Toolbar: Sort, In-Stock, Density */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-niksen-border text-label">
        <div className="flex items-center gap-6">
          {/* In Stock Toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={toggleInStock}
              className="accent-niksen-black w-3.5 h-3.5 rounded-micro cursor-pointer"
            />
            <span className="tracking-widest uppercase text-niksen-dark">IN-STOCK ONLY</span>
          </label>

          {/* Sort Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-niksen-muted tracking-widest">SORT:</span>
            <select
              value={currentSortVal}
              onChange={handleSortChange}
              className="bg-transparent border-0 text-label tracking-widest font-medium uppercase text-niksen-black focus:outline-none cursor-pointer pr-2"
            >
              <option value="newest">NEWEST FIRST</option>
              <option value="price-asc">PRICE: LOW TO HIGH</option>
              <option value="price-desc">PRICE: HIGH TO LOW</option>
            </select>
          </div>
        </div>

        {/* View Density Switcher (2 - 4 - 8) */}
        <div>
          <ViewDensitySwitcher density={density} onDensityChange={setDensity} />
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-portrait bg-niksen-border rounded-micro" />
              <div className="h-3 bg-niksen-border w-2/3 rounded-micro" />
              <div className="h-3 bg-niksen-border w-1/3 rounded-micro" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-niksen-border rounded-micro space-y-4">
          <p className="text-xs uppercase tracking-widest text-niksen-muted">
            NO ARCHIVE PIECES FOUND MATCHING SELECTION.
          </p>
          {slug ? (
            <Link
              to="/shop"
              className="inline-block text-label tracking-widest underline hover:text-niksen-muted uppercase"
            >
              EXPLORE FULL CATALOG
            </Link>
          ) : (
            <button
              onClick={() => setSearchParams({})}
              className="text-label tracking-widest underline hover:text-niksen-muted uppercase"
            >
              RESET ALL FILTERS
            </button>
          )}
        </div>
      ) : (
        <div className={`grid ${getGridColsClass(density)}`}>
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
