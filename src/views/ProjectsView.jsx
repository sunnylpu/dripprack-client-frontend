import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { ArrowUpRight, Loader2 } from 'lucide-react';

export function ProjectsView() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api.projects.list()
      .then((res) => {
        if (!isMounted) return;
        setProjects(res?.data || []);
      })
      .catch(() => {
        if (isMounted) setProjects([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-20 space-y-16">
      {/* Header */}
      <div className="border-b border-niksen-border pb-8">
        <span className="text-label text-niksen-muted tracking-widest block mb-1">
          EDITORIAL ARCHIVE
        </span>
        <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight font-normal">
          CAMPAIGNS &amp; VISUAL PROJECTS
        </h1>
        <p className="text-xs md:text-sm text-niksen-muted max-w-2xl mt-2 font-light leading-relaxed">
          Documentary photo series, seasonal lookbooks, and collaborative design explorations produced between Montréal and Seoul.
        </p>
      </div>

      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-niksen-black" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-niksen-border rounded-micro">
          <p className="text-xs uppercase tracking-widest text-niksen-muted">
            NO PUBLISHED CAMPAIGNS AT PRESENT.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {projects.map((proj) => (
            <Link
              key={proj._id || proj.slug}
              to={`/projects/${proj.slug}`}
              className="group block space-y-4"
            >
              <div className="aspect-[16/10] bg-niksen-border overflow-hidden rounded-micro relative">
                <img
                  src={proj.heroMediaUrl || proj.coverImage || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80'}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute top-3 left-3 bg-niksen-black/80 text-niksen-white text-[10px] tracking-widest px-2.5 py-1 uppercase font-mono rounded-micro backdrop-blur-xs">
                  {proj.season || 'PROJECT'}
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg md:text-xl font-serif uppercase tracking-tight group-hover:underline">
                    {proj.title}
                  </h2>
                  <p className="text-xs text-niksen-muted line-clamp-2 mt-1 font-sans">
                    {proj.statement || proj.description || proj.concept}
                  </p>
                </div>
                <ArrowUpRight size={18} className="text-niksen-muted group-hover:text-niksen-black transition-colors flex-shrink-0 mt-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
