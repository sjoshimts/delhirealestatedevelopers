// Unit types, amenities and key facts per project, as stated on the developer's official project page
// on the date below. Prices are the starting price the developer publishes; null means it publishes none
// (shown as "Price on request"). Never add an amenity or price the source does not list.
const D = '2026-12-10';
const P = (text) => ({ text, asOf: D });

export const DETAILS = {
  // ---------- Max Estates: residential (Live Well) ----------
  'the-bungalows': { price: P('₹15 Cr onwards'), units: ['4 Bedroom', '4 Bedroom Large', 'Townhouses', 'Penthouses'],
    key: [['Land', '~7.25 acres'], ['Towers', '2 standalone towers'], ['Homes', '243'], ['Open space', '5.4 acres'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Clubhouse within the gardens', 'Swimming pool', 'Gym', 'Sports courts', 'Cricket', 'Cycling and jogging tracks', 'Indoor games', 'Spa, sauna and steam', 'Salon', 'Restaurant, deli and bar', 'Business centre and co-working', 'Library', 'Banquet and multipurpose lawn', 'Children\'s play areas', 'Amphitheatre', 'Forest landscape and orchard grove', 'Rooftop gardens', 'Care at Home support'] },
  'estate-360': { price: null, units: ['3 Bedroom', '3 Bedroom+ (Type A and B)', '4 Bedroom'],
    key: [['Location', 'Dwarka Expressway and Central Peripheral Road'], ['Landscape', '700+ trees, 33 species'], ['Senior living', 'Managed by Antara'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Car-free ground plaza', 'Swimming pool and toddlers\' pool', 'Two community clubs', 'Dedicated sports block', 'Healthcare amenities', 'Golf putting area', 'Convenience retail', 'Gymnasiums', 'Children\'s den', 'Senior park', 'Pet park', 'Lawn tennis court', 'Padel tennis courts', 'Cricket pitch', 'Badminton courts', 'Squash court', 'Amphitheatre', 'Jogging path', 'Cycling track', 'Serpentine lake'] },
  'estate-361': { price: P('₹6.65 Cr onwards'), units: ['3 Bedroom', '3 Bedroom (A)', '4 Bedroom', 'Double-storey penthouses'],
    key: [['Amenities', '2,00,000+ sq. ft.'], ['Wellness', 'Integrated wellness centre by Antara'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Car-free ground plaza', 'Swimming pool and toddlers\' pool', 'Community clubhouse', 'Dedicated sports block', 'Healthcare amenities', 'Golf putting area', 'Convenience retail', 'Gymnasiums', 'Children\'s den', 'Children\'s waterpad', 'Seniors\' park', 'Lawn tennis courts', 'Rooftop padel courts', 'Cricket pitch', 'Badminton courts', 'Squash court', 'Events lawn', 'Tree court plaza', 'Jogging path', 'Winding lake'] },
  'the-terraces': { price: P('₹2.60 Cr onwards'), units: ['1.5 Bedroom', '2 Bedroom', 'Duplex loft-style residences'],
    key: [['Carpet area', '595 to 877 sq. ft. (RERA)'], ['Amenities', '80,000+ sq. ft.'], ['Forest', '1+ acre, 1,000+ native plants'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Gymnasium', 'Swimming pool', 'Padel tennis court', 'Pickleball court', 'Cricket pitch', 'Indoor games', 'Rock climbing (terrace)', 'Yoga deck (terrace)', 'Restaurant, deli and pool bar', 'Farm-to-table kitchen', 'Multipurpose hall', 'Integrated wellness centre', 'Care at Home by Antara', '24x7 ambulance', 'Pharmacy, salon and convenience store', 'Pet store and crèche', 'Early learning centre', 'Business centre and co-working'] },
  'estate-105': { price: P('₹10.51 Cr onwards'), units: ['4 Bedroom', '4 Bedroom + FL', 'Duplex', 'Townhouse', 'Sky Villa'],
    key: [['Homes per floor', '4, with private lift lobbies'], ['Amenities', '72,000+ sq. ft.'], ['Launch', '19 March 2026'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Car-free ground plaza', 'Elevated jogging track', 'Cycling path', 'Indoor swimming pool and toddlers\' pool', 'Spa and sauna', 'Gymnasium and kids\' gym', 'Children\'s play areas', 'Tree house', 'Dedicated sports block', 'Rock climbing wall', 'Padel tennis courts', 'Squash courts', 'Indoor badminton', 'Pickleball court', 'Table tennis', 'Community clubhouse', 'Amphitheatre', 'Convenience retail'] },
  'estate-128': { price: null, units: ['The Deck (2,378 sq. ft.)', 'The Deck Suite (2,389 sq. ft.)', 'The Terrace (2,820 sq. ft.)', 'The Terrace Suite (2,841 sq. ft.)'],
    key: [['Configuration', '4 and 5 bedroom units'], ['Density', '~27 homes per acre'], ['Clubhouse', '~46,000 sq. ft. (The Hub)'], ['Landscape', '~7 acres']],
    amenities: ['Swimming pool', 'Spa', 'All-day dining', 'Lawn tennis court', 'Paddle tennis court', 'Practice cricket net', 'Jogging path', 'Cycling track', 'Amphitheatre', 'Central plaza and cabanas', 'Pet park', 'Orchards', 'Agrarian fields', 'Terraced ghat', 'Banyan court', 'Kids\' play area'] },
  'max-one': { price: null, units: ['Bare-shell residences of about 10,000 sq. ft.'],
    key: [['Club', '~60,000 sq. ft. Max Members\' Club'], ['Services', 'Fully serviced residences'], ['Retail', 'The Loop promenade']],
    amenities: ['Indoor pool and kids\' pool', 'Yoga studio', 'Gymnasium', 'Wellness atelier', 'Kids\' playzone', 'Curated dining', 'Lounge bar', 'Work Well suites', 'In-home butler and culinary staff', 'Concierge', 'Housekeeping', 'Pet care', 'Healthcare amenities', 'Recreational sports court'] },
  // ---------- Max Estates: commercial (Work Well) ----------
  'max-towers': { price: null, status: 'Completed and operational', key: [['Rating', 'LEED Platinum certified'], ['Location', 'Sector 16B, Noida, at the edge of South Delhi']],
    amenities: ['Wellness room', 'Food court', '130-seat auditorium', 'Salon', 'Early learning centre', 'Sports amenities'] },
  'max-house': { price: null, status: 'Completed (Phase 2 occupancy December 2023)', key: [['Campus', '~1.8 acres, two office blocks and an amenities block'], ['Floor plate', '~13,000 sq. ft.'], ['Rating', 'LEED Gold, IGBC Gold']],
    amenities: ['The Hub amenities block', 'Work Well lounge', 'Open-air terrace', 'Work Well suites', 'Food court', 'Eat Well restaurant', 'Green walkways', '3-tier air treatment'] },
  'max-square': { price: null, status: 'Completed (completion certificate February 2023)', key: [['Floor plate', '~53,551 sq. ft.'], ['Rating', 'IGBC Platinum certified']],
    amenities: ['10,690 sq. ft. central forest courtyard', 'Retail and multi-cuisine F&B', '410-seat food court', '24x7 shuttle to the metro'] },
  'max-square-two': { price: null, status: 'Under development', key: [['Development potential', '~1 mn sq. ft.'], ['Campus', 'Part of the ~7-acre Max Square campus']],
    amenities: ['~11,000 sq. ft. central forest courtyard', 'Experiential retail', 'Food atrium', 'Signature cafés and restaurants', 'Wellness centre', 'Recreational sports courts', 'Early learning centre', 'Multipurpose event space'] },
  'max-district': { price: null, status: 'Under development', key: [['Land', '7.15 acres on Golf Course Extension Road'], ['Development potential', '~1.6 mn sq. ft.'], ['Ratings', 'LEED Platinum and WiredScore Platinum pre-certified']],
    amenities: ['Central Street retail and dining', 'Sunken garden', '~30,000 sq. ft. green cover', 'Cafés and F&B', 'Convenience stores', 'Wellness centre', 'Multipurpose space', 'Early learning centre'] },
  // ---------- Other developers ----------
  'godrej-sora': { price: P('₹11.80 Cr onwards (4 BHK), excluding GST and charges'), units: ['3 BHK', '4 BHK'], key: [['Homes', '244']],
    amenities: ['Shiki Clubhouse', 'Swimming pool and deck', 'Rooftop leisure zones', 'Indoor onsen-inspired pool', 'Sunken seating', 'Triple-height tower lobbies'] },
  'godrej-samaris': { price: P('₹9.84 Cr onwards'), units: ['3 BHK', '4 BHK'], key: [['Clubhouses', 'Two']], amenities: [] },
  'cloverdale-spr': { price: null, units: ['3 BHK', '3 BHK + Utility', '4 BHK + Utility'],
    amenities: ['Entrance boulevard and fountain', 'Pet gardens', 'Miyawaki forest', 'Medicinal garden', 'Jogging track', 'Lap pool, kids\' pool and leisure pool', 'Outdoor gym', 'Practice cricket pitch', 'Badminton', 'Half basketball court', 'Clubhouse', 'Table tennis and foosball', '5-tier security'] },
  'sobha-aranya-phase-1': { price: P('₹7.1 Cr onwards'), units: ['3 Bedroom', '4 Bedroom'], key: [['Land', '31 acres'], ['Homes', '524']],
    amenities: ['6-lane Olympic-size pool', '90,676 sq. ft. clubhouse', 'Camping grounds', 'Celebration lawn', 'Hanging garden', 'Forest grove', 'Pet park', 'Reflexology pavilion', 'Kids\' pool', 'Fountain deck'] },
  'sobha-crescent-phase-1': { price: null, units: ['3 BHK', '4 BHK'], key: [['Land', '11.99 acres (Phase I 4.96 acres)'], ['Homes', '336 in Phase I, 2 towers']],
    amenities: ['Nature trail', 'The Jetty', 'Central plaza', 'Skating rink', 'Reflexology walk', 'Kids\' bay', 'Active arena'] },
  'birla-arika': { units: ['4 BHK'], key: [['Land', '13.275 acres'], ['Homes per floor', '2']],
    amenities: ['Resort-style pool', 'Fitness and wellness club', 'Pilates and workout studio', 'Squash and tennis', 'Indoor court and badminton', 'Social club with private dining', 'Karaoke studio', 'Coffee shop and bakery', 'Kids\' club with crèche', 'Jogging and multimodal track', 'Meditation decks', 'Sensory gardens', 'Elevated walkway linking four clubhouses'] },
  'serenity-hills-phase-2': { price: null, key: [['Towers', '7'], ['Landscape', '20+ acres, 8-acre central greens'], ['Green rating', 'IGBC Platinum Pre-Certified']],
    amenities: ['Water element and promenade', 'Yoga lawns and meditation zones', 'Forest trails', 'Jogging and cycling paths', 'Pet park', 'Swimming pool and kids\' pool', 'Wellness spa'] },
};
