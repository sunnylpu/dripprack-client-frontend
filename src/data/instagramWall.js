/**
 * DripRack "The Instagram Wall" Data Store
 * Mix of vertical 9:16 video reels and verified customer photo reviews.
 * 
 * =======================================================================
 * HOW TO UPDATE WITH YOUR OWN INSTAGRAM REELS OR LOCAL VIDEOS:
 * 1. For external videos/reels: Replace 'src' with your hosted MP4 or CDN URL.
 * 2. For local video files: Place your .mp4 in /public/videos/ and set src to '/videos/reel_1.mp4'.
 * 3. Update 'username', 'caption', 'quote', and 'poster' as desired.
 * =======================================================================
 */

export const instagramWallData = [
  {
    id: 'ig-1',
    type: 'video',
    username: '@aarav.m',
    handle: 'aarav.m',
    caption: 'Fall drop outerwear styling in Mumbai. The boxy cut is insane 🔥',
    src: 'https://estudioniksen.com/cdn/shop/videos/c/vp/8646ef9c189740bf93c0a2c8d9b42e80/8646ef9c189740bf93c0a2c8d9b42e80.HD-720p-4.5Mbps-101245131.mp4?v=0', // <-- PASTE YOUR REEL MP4 URL HERE
    poster: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    likes: '4.2k'
  },
  {
    id: 'ig-2',
    type: 'review',
    username: '@tanvi_k',
    name: 'Tanvi Kapoor',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    quote: 'The 520 GSM Boxy Hoodie feels like wearable architecture. Best streetwear pickup of 2026. Delivered in 3 days with COD.',
    productTagged: 'Double-Layered 520 GSM Boxy Hoodie'
  },
  {
    id: 'ig-3',
    type: 'video',
    username: '@kabir_fits',
    handle: 'kabir_fits',
    caption: '14oz Raw Japanese Selvedge Denim breaking in nicely after 30 days wear.',
    src: 'https://estudioniksen.com/cdn/shop/videos/c/vp/b2d6fe38e4dc417da783732b53b81bc9/b2d6fe38e4dc417da783732b53b81bc9.HD-720p-4.5Mbps-98935417.mp4?v=0', // <-- PASTE YOUR REEL MP4 URL HERE
    poster: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
    likes: '8.9k'
  },
  {
    id: 'ig-4',
    type: 'review',
    username: '@rohan.drip',
    name: 'Rohan Sharma',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    quote: 'Customer service on WhatsApp was so quick to assist with sizing. Reversible puffer jacket exceeded all expectations.',
    productTagged: 'Reversible Heavy Down Puffer'
  },
  {
    id: 'ig-5',
    type: 'video',
    username: '@diya.street',
    handle: 'diya.street',
    caption: 'Unboxing the Brushed Alpaca Cardigan in Delhi chilly mornings ☕️',
    src: 'https://estudioniksen.com/cdn/shop/videos/c/vp/6fb1bc7d8cac42769e7ec5852b4028f7/6fb1bc7d8cac42769e7ec5852b4028f7.HD-720p-4.5Mbps-87401522.mp4?v=0', // <-- PASTE YOUR REEL MP4 URL HERE
    poster: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&q=80',
    likes: '6.1k'
  },
  {
    id: 'ig-6',
    type: 'review',
    username: '@meera.v',
    name: 'Meera Varma',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    quote: 'Paid via GPay UPI in 5 seconds. The heavyweight mineral wash tee drape is unmatched by anything else in India.',
    productTagged: 'Heavyweight Boxy Mineral Wash Tee'
  },
  {
    id: 'ig-7',
    type: 'video',
    username: '@sid_archive',
    handle: 'sid_archive',
    caption: 'Dripprack Montreal Flagship vibes brought to Bangalore streets.',
    src: 'https://estudioniksen.com/cdn/shop/videos/c/vp/8646ef9c189740bf93c0a2c8d9b42e80/8646ef9c189740bf93c0a2c8d9b42e80.HD-720p-4.5Mbps-101245131.mp4?v=0', // <-- PASTE YOUR REEL MP4 URL HERE
    poster: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    likes: '12.4k'
  },
  {
    id: 'ig-8',
    type: 'review',
    username: '@ananya_s',
    name: 'Ananya Singhania',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    quote: 'The ribbed cashmere beanie in charcoal is essential luxury. Arrived in signature luxury unboxing sleeve.',
    productTagged: 'Architectural Ribbed Cashmere Beanie'
  }
];
