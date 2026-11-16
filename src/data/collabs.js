/**
 * DripRack Collabs Data Store
 * "COLLABS — Dripprack × The Culture"
 * Easily edit collaborator details, images, descriptions, drop dates, and links.
 */

export const collabsData = [
  {
    id: 'collab-tokyo',
    featured: true,
    brand: 'TOKYO UNDERGROUND',
    title: 'DRIPRACK × TOKYO UNDERGROUND',
    year: '2026',
    dropDate: '2026-11-28T18:00:00+05:30', // Target countdown date (ISO format)
    tag: 'LIMITED DROP — 100 PIECES WORLDWIDE',
    description:
      'Engineered in collaboration with Shibuya’s premier subterranean design studio. Combining industrial water-repellent Japanese cordura with Montreal draped boxy tailoring.',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
    link: '/collections/collab-tokyo-underground',
    itemsCount: '6 Exclusive Silhouettes',
    location: 'Shibuya, Tokyo / Montreal'
  },
  {
    id: 'collab-seoul',
    featured: false,
    brand: 'SEOUL ARCHIVE',
    title: 'DRIPRACK × SEOUL ARCHIVE',
    year: '2025',
    tag: 'ARCHIVE CAPSULE',
    description:
      'Heavyweight 600 GSM mineral-washed knitwear and structured raw-edge overshirts inspired by Hannam-dong architecture.',
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85',
    link: '/collections/collab-seoul-archive',
    itemsCount: 'Sold Out'
  },
  {
    id: 'collab-montreal',
    featured: false,
    brand: 'MONTREAL AUDIO LAB',
    title: 'DRIPRACK × AUDIO LAB',
    year: '2025',
    tag: 'STUDIO ESSENTIALS',
    description:
      'Acoustic-dampening fleece hoodies and utility listening accessories engineered for studio producers and audiophiles.',
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=85',
    link: '/collections/collab-montreal-audio-lab',
    itemsCount: 'Vault Restock'
  }
];
