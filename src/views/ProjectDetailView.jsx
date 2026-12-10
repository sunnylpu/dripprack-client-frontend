import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/apiClient.js';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { ArrowLeft, Loader2 } from 'lucide-react';

export function ProjectDetailView() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    api.projects.getBySlug(slug)
      .then((res) => {
        if (!isMounted) return;
        setProject(res?.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Campaign not found');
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
      <div className="py-24 flex items-center justify-center min-h-[60vh]">
        <Loader2 size={24} className="animate-spin text-niksen-black" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <p className="text-xs uppercase tracking-widest text-niksen-muted">
          CAMPAIGN COULD NOT BE RETRIEVED.
        </p>
        <Link to="/projects" className="text-label underline uppercase">
          RETURN TO PROJECTS
        </Link>
      </div>
    );
  }

  const galleryImages = project.gallery || [];
  const taggedProducts = project.taggedProducts || [];

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16 space-y-16">
      {/* Back link */}
      <Link
        to="/projects"
        className="text-label tracking-widest text-niksen-muted hover:text-niksen-black inline-flex items-center gap-1.5"
      >
        <ArrowLeft size={12} />
        <span>BACK TO ALL PROJECTS</span>
      </Link>

      {/* Story Header */}
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3 text-xxs font-mono text-niksen-muted uppercase">
          <span>{project.season || 'ARCHIVE'}</span>
          <span>&bull;</span>
          <span>{project.location || 'MONTRÉAL'}</span>
        </div>

        <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight font-normal">
          {project.title}
        </h1>

        <p className="text-sm md:text-base text-niksen-dark font-light leading-relaxed font-sans">
          {project.statement || project.description || project.concept}
        </p>

        {project.credits && (
          <div className="pt-2 text-xxs font-mono text-niksen-muted space-y-1">
            {project.credits.photographer && <div>PHOTOGRAPHY: {project.credits.photographer}</div>}
            {project.credits.styling && <div>STYLING: {project.credits.styling}</div>}
          </div>
        )}
      </div>

      {/* Full-Bleed Cover Image */}
      {(project.heroMediaUrl || project.coverImage) && (
        <div className="w-full aspect-[21/9] bg-niksen-border overflow-hidden rounded-micro">
          <img
            src={project.heroMediaUrl || project.coverImage}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Editorial Gallery Images */}
      {galleryImages.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {galleryImages.map((frame, idx) => {
            const imgUrl = typeof frame === 'string' ? frame : frame?.url;
            const caption = typeof frame === 'object' ? frame?.caption : null;
            if (!imgUrl) return null;
            return (
              <div
                key={idx}
                className={`${frame?.layout === 'FULL_BLEED' ? 'md:col-span-2 aspect-[16/9]' : 'aspect-portrait'} bg-niksen-border overflow-hidden rounded-micro relative`}
              >
                <img
                  src={imgUrl}
                  alt={caption || `${project.title} — Frame ${idx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {caption && (
                  <p className="mt-2 text-xs font-mono text-niksen-muted">{caption}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Shoppable Tagged Silhouettes */}
      {taggedProducts.length > 0 && (
        <section className="border-t border-niksen-border pt-16 space-y-8">
          <div>
            <span className="text-label text-niksen-muted tracking-widest block mb-1">
              CAMPAIGN WARDROBE
            </span>
            <h2 className="text-xl md:text-2xl font-serif uppercase tracking-tight">
              FEATURED SILHOUETTES IN THIS PROJECT
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {taggedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
