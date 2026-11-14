import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { AccordionItem } from '../components/ui/Accordion.jsx';
import { ShieldCheck, Truck, RefreshCw, Mail, MapPin } from 'lucide-react';

export function StaticPageView() {
  const { page } = useParams();

  if (page === 'about') {
    return (
      <div className="max-w-4xl mx-auto px-6 md:px-8 py-16 md:py-24 space-y-16">
        {/* Header */}
        <div className="border-b border-niksen-border pb-8 space-y-3">
          <span className="text-label text-niksen-muted tracking-widest uppercase">
            ORIGIN &amp; PHILOSOPHY
          </span>
          <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight font-normal">
            THE ART OF DOING NOTHING
          </h1>
        </div>

        {/* Narrative */}
        <div className="space-y-8 text-sm md:text-base font-light leading-relaxed text-niksen-dark">
          <p>
            DRIPRACK was founded at the intersection of architectural minimalism and the Dutch philosophy of <em>Niksen</em> — the intentional practice of slowing down, observing without purpose, and allowing the human psyche space to breathe.
          </p>

          <blockquote className="border-l-2 border-niksen-black pl-6 py-2 my-8 font-serif text-xl md:text-2xl text-niksen-black font-normal">
            &ldquo;In an era designed to capture every second of attention, true quiet is the ultimate rarity.&rdquo;
          </blockquote>

          <p>
            Our garments are constructed without overt branding, graphics, or transient trend cues. We source ultra-heavyweight 480GSM Japanese loopback cottons, dry-handle wool blends, and raw Japanese selvedge denim to create silhouetted forms that endure both time and movement.
          </p>
        </div>

        {/* Studios */}
        <div className="border-t border-niksen-border pt-12 space-y-6">
          <span className="text-label text-niksen-muted tracking-widest uppercase block">
            STUDIO BASES &bull; ARCHIVE HUBS
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-mono">
            <div className="p-6 border border-niksen-border rounded-micro bg-niksen-light space-y-2">
              <div className="flex items-center gap-2 font-semibold text-niksen-black uppercase">
                <MapPin size={14} />
                <span>STUDIO 01 — MONTRÉAL</span>
              </div>
              <p className="text-niksen-muted leading-relaxed font-sans">
                Design studio &amp; North American archive. 45.5017° N, 73.5673° W. Open by appointment for private fittings and textile archives.
              </p>
            </div>

            <div className="p-6 border border-niksen-border rounded-micro bg-niksen-light space-y-2">
              <div className="flex items-center gap-2 font-semibold text-niksen-black uppercase">
                <MapPin size={14} />
                <span>STUDIO 02 — SEOUL</span>
              </div>
              <p className="text-niksen-muted leading-relaxed font-sans">
                Material research &amp; East Asian distribution laboratory. 37.5665° N, 126.9780° E. Garment dyeing and hardware engineering.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Support / Client Care Page
  return (
    <div className="max-w-4xl mx-auto px-6 md:px-8 py-16 md:py-24 space-y-16">
      {/* Header */}
      <div className="border-b border-niksen-border pb-8 space-y-3">
        <span className="text-label text-niksen-muted tracking-widest uppercase">
          CLIENT CARE &amp; INQUIRIES
        </span>
        <h1 className="font-serif text-3xl md:text-5xl uppercase tracking-tight font-normal">
          SUPPORT &amp; POLICIES
        </h1>
        <p className="text-xs md:text-sm text-niksen-muted font-light leading-relaxed">
          Comprehensive details on international shipping, duties, exchanges, and sizing specifications.
        </p>
      </div>

      {/* Accordions */}
      <div className="divide-y divide-niksen-border border-y border-niksen-border">
        <AccordionItem title="SHIPPING &amp; CUSTOMS DUTIES" defaultOpen={true}>
          <div className="space-y-3 text-xs text-niksen-dark leading-relaxed font-sans">
            <p>
              We provide complimentary tracked shipping on all orders over $50.00 USD. Orders are dispatched from Montréal or Seoul within 24 to 48 hours of purchase.
            </p>
            <p className="font-semibold text-niksen-black">
              NO SURPRISES AT DELIVERY: All international taxes, VAT, and customs duties are fully included in our checkout pricing. You will never be asked to pay additional tariffs upon parcel arrival.
            </p>
          </div>
        </AccordionItem>

        <AccordionItem title="RETURNS &amp; ARCHIVE EXCHANGES">
          <div className="space-y-3 text-xs text-niksen-dark leading-relaxed font-sans">
            <p>
              We accept returns on all unworn, unwashed garments with original tags intact within 14 days of delivery.
            </p>
            <p>
              To initiate a return or size exchange, please sign into your client account or contact concierge@estudioniksen.com with your order reference number.
            </p>
          </div>
        </AccordionItem>

        <AccordionItem title="GARMENT CARE &amp; LONGEVITY">
          <div className="space-y-3 text-xs text-niksen-dark leading-relaxed font-sans">
            <p>
              Our heavyweight fleece (480 GSM) and raw textiles are pre-shrunk, yet proper care ensures maximum lifespan:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Always wash inside out with cold water (30°C or below) on gentle cycle.</li>
              <li>Use mild, plant-based detergent. Never bleach or use synthetic fabric softeners.</li>
              <li>Reshape while damp and lay flat to dry in shade. Do not tumble dry.</li>
              <li>Iron on low heat with garment turned inside out.</li>
            </ul>
          </div>
        </AccordionItem>

        <AccordionItem title="AUTHENTICITY &amp; PACKAGING">
          <div className="space-y-3 text-xs text-niksen-dark leading-relaxed font-sans">
            <p>
              Every garment is packed in biodegradable glassine paper within custom recyclable matte cartons. We do not use single-use virgin plastics.
            </p>
          </div>
        </AccordionItem>
      </div>

      {/* Direct Contact Card */}
      <div className="p-8 border border-niksen-border rounded-micro bg-niksen-light flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="text-label text-niksen-muted uppercase tracking-widest block">
            CONCIERGE DESK
          </span>
          <p className="text-sm font-semibold uppercase tracking-wider text-niksen-black">
            NEED BESPOKE SIZING GUIDANCE?
          </p>
          <p className="text-xs text-niksen-muted">
            Our atelier specialists respond to all inquiries within 12 business hours.
          </p>
        </div>

        <a
          href="mailto:support@estudioniksen.com"
          className="bg-niksen-black text-niksen-white px-6 py-3 text-label tracking-widest hover:bg-niksen-dark transition-colors uppercase rounded-micro inline-flex items-center gap-2 self-start sm:self-auto flex-shrink-0"
        >
          <Mail size={14} />
          <span>CONTACT CONCIERGE</span>
        </a>
      </div>
    </div>
  );
}
