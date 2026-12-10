import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/apiClient.js';
import { setPricingRate } from '../lib/formatters.js';

const StoreContext = createContext(null);

const CACHE_KEY = 'dripprack_store_metadata_v1';

const FALLBACK_CONFIG = {
  currency: 'INR',
  shipping: { flatFeeCents: 15000, freeShippingThresholdCents: 199900 }, // Free shipping above ₹1,999
  announcement: {
    text: 'FREE ALL-INDIA EXPRESS SHIPPING ON ORDERS ABOVE ₹1,999 • COD AVAILABLE',
    link: '/shop'
  },
  editorial: {
    tagline: 'The Art of Doing Nothing',
    subheading: 'Unisex elevated contemporary streetwear and living space essentials engineered between Montreal and Seoul.',
    spotifyPlaylistUrl: 'https://open.spotify.com'
  },
  locations: [
    {
      city: 'Montreal',
      name: 'Atelier & Flagship',
      address: '420 Rue Saint-Paul Ouest, Montréal, QC H2Y 2A6',
      hours: 'Mon – Sat: 11:00 – 19:00 | Sun: 12:00 – 17:00'
    },
    {
      city: 'Seoul',
      name: 'Design Studio & Showroom',
      address: '24 Hannam-daero 20-gil, Yongsan-gu, Seoul',
      hours: 'Tue – Sun: 12:00 – 20:00'
    }
  ]
};

const FALLBACK_CATEGORIES = [
  { _id: 'cat_jackets', name: 'Jackets', slug: 'jackets' },
  { _id: 'cat_hoodies', name: 'Hoodies', slug: 'hoodies' },
  { _id: 'cat_shirts', name: 'Shirts', slug: 'shirts' },
  { _id: 'cat_tshirts', name: 'T-Shirts', slug: 't-shirts' },
  { _id: 'cat_pants', name: 'Pants', slug: 'pants' },
  { _id: 'cat_sweatshirts', name: 'Sweatshirts', slug: 'sweatshirts' }
];

function getInitialStoreState() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      return {
        config: parsed.config || FALLBACK_CONFIG,
        collections: parsed.collections || [],
        categories: (parsed.categories && parsed.categories.length > 0) ? parsed.categories : FALLBACK_CATEGORIES,
        sections: parsed.sections || [],
        hasHydratedFromCache: true
      };
    }
  } catch {
    // Ignore JSON or localStorage access restrictions
  }
  return {
    config: FALLBACK_CONFIG,
    collections: [],
    categories: FALLBACK_CATEGORIES,
    sections: [],
    hasHydratedFromCache: false
  };
}

export function StoreProvider({ children }) {
  const [initialData] = useState(getInitialStoreState);
  const [config, setConfig] = useState(initialData.config);
  const [collections, setCollections] = useState(initialData.collections);
  const [categories, setCategories] = useState(initialData.categories);
  const [sections, setSections] = useState(initialData.sections);
  // Never block UI rendering: initial paint is instant (0ms)
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Stale-While-Revalidate: Fetch fresh metadata in background
    Promise.allSettled([
      api.config.get(),
      api.collections.list(),
      api.categories.list(),
      api.sections.list({ page: 'home' })
    ]).then(([configRes, colRes, catRes, secRes]) => {
      if (!isMounted) return;

      let updatedConfig = config;
      let updatedCols = collections;
      let updatedCats = categories;
      let updatedSecs = sections;

      if (configRes.status === 'fulfilled' && configRes.value?.data) {
        updatedConfig = configRes.value.data;
        if (updatedConfig?.pricing?.usdToInrRate) {
          setPricingRate(updatedConfig.pricing.usdToInrRate);
        }
        setConfig(updatedConfig);
      }
      if (colRes.status === 'fulfilled') {
        const colData = colRes.value?.data;
        updatedCols = Array.isArray(colData) ? colData : (colData?.collections || colData?.items || []);
        setCollections(updatedCols);
      }
      if (catRes.status === 'fulfilled') {
        const catData = catRes.value?.data;
        const cats = Array.isArray(catData) ? catData : (catData?.categories || []);
        if (cats.length > 0) {
          updatedCats = cats;
          setCategories(updatedCats);
        }
      }
      if (secRes.status === 'fulfilled') {
        const secData = secRes.value?.data;
        updatedSecs = Array.isArray(secData) ? secData : (secData?.sections || []);
        setSections(updatedSecs);
      }

      // Cache updated metadata to localStorage for instant subsequent loads
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            config: updatedConfig,
            collections: updatedCols,
            categories: updatedCats,
            sections: updatedSecs,
            timestamp: Date.now()
          })
        );
      } catch {
        // Ignore quota/private mode errors
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const getSection = (key) => {
    return sections.find((s) => s.sectionKey === key.toLowerCase()) || null;
  };

  return (
    <StoreContext.Provider
      value={{
        config,
        currency: config?.currency || 'USD',
        shipping: config?.shipping || { flatFeeCents: 500, freeShippingThresholdCents: 5000 },
        announcement: config?.announcement || {
          text: 'All prices include duties and taxes. No surprises at delivery.',
          link: '/pages/support'
        },
        editorial: config?.editorial || {
          tagline: 'The Art of Doing Nothing',
          subheading: 'Unisex elevated contemporary streetwear and living space essentials engineered between Montreal and Seoul.',
          spotifyPlaylistUrl: 'https://open.spotify.com'
        },
        locations: config?.locations || [],
        collections,
        categories,
        sections,
        getSection,
        isLoading
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
