import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/apiClient.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sections, setSections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      api.config.get(),
      api.collections.list(),
      api.categories.list(),
      api.sections.list({ page: 'home', isActive: true })
    ]).then(([configRes, colRes, catRes, secRes]) => {
      if (!isMounted) return;

      if (configRes.status === 'fulfilled') {
        setConfig(configRes.value?.data || null);
      }
      if (colRes.status === 'fulfilled') {
        const colData = colRes.value?.data;
        const cols = Array.isArray(colData) ? colData : (colData?.collections || colData?.items || []);
        setCollections(cols);
      }
      if (catRes.status === 'fulfilled') {
        const catData = catRes.value?.data;
        const cats = Array.isArray(catData) ? catData : (catData?.categories || []);
        setCategories(cats);
      }
      if (secRes.status === 'fulfilled') {
        const secData = secRes.value?.data;
        const secs = Array.isArray(secData) ? secData : (secData?.sections || []);
        setSections(secs);
      }
      setIsLoading(false);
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
          link: '/support'
        },
        editorial: config?.editorial || {
          tagline: 'The Art of Doing Nothing',
          subheading: 'Elevated contemporary streetwear and living space essentials.',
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

