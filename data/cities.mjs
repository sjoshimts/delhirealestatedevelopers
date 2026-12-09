// Jurisdiction per city. Developer and project lists fill in from data/developers.mjs.
export const CITIES = [
  { slug: 'delhi', district: 'National Capital Territory of Delhi', authority: 'Delhi Development Authority (DDA)', name: 'Delhi', rera: 'delhi', priority: 1, hue: 12,
    note: 'Delhi is covered by its own RERA authority. Many large residential schemes in the city are redevelopment or land pooling projects, which are listed here only once registered.' },
  { slug: 'gurugram', district: 'Gurugram district, Haryana', authority: 'Gurugram Metropolitan Development Authority (GMDA)', name: 'Gurugram', rera: 'hreraGgm', priority: 1, hue: 205 },
  { slug: 'noida', district: 'Gautam Buddh Nagar, Uttar Pradesh', authority: 'Noida Authority', name: 'Noida', rera: 'up', priority: 1, hue: 150 },
  { slug: 'greater-noida', district: 'Gautam Buddh Nagar, Uttar Pradesh', authority: 'Greater Noida Industrial Development Authority', name: 'Greater Noida', rera: 'up', priority: 1, hue: 40 },
  { slug: 'greater-noida-west', district: 'Gautam Buddh Nagar, Uttar Pradesh', authority: 'Greater Noida Industrial Development Authority', name: 'Greater Noida West', rera: 'up', priority: 2, hue: 280 },
  { slug: 'ghaziabad', district: 'Ghaziabad district, Uttar Pradesh', authority: 'Ghaziabad Development Authority (GDA)', name: 'Ghaziabad', rera: 'up', priority: 1, hue: 330 },
  { slug: 'faridabad', district: 'Faridabad district, Haryana', authority: 'Faridabad Metropolitan Development Authority (FMDA)', name: 'Faridabad', rera: 'hreraPkl', priority: 2, hue: 95 },
];

// Real city photos from Wikimedia Commons, used under the licence shown, with credit on every use.
const CITY_PHOTOS = {
  delhi: { file: 'India_Gate,_New_Delhi_from_West.jpg', alt: 'India Gate, New Delhi, seen from the west', author: 'Nikhilb239', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  gurugram: { file: 'Cyber_City_View.jpg', alt: 'Office towers at DLF Cyber City, Gurugram', author: 'Tarun4u', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  noida: { file: 'View_of_Noida_city_from_the_Hilton_Noida.jpg', alt: 'View over Noida from a hotel tower', author: 'Edmund Gall', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/' },
  ghaziabad: { file: 'Indirapuram.jpg', alt: 'Residential towers in Indirapuram, Ghaziabad', author: 'Mnstwr2418', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  faridabad: { file: 'Most_Beautiful_Lake_in_Faridabad.jpg', alt: 'Lake in the Aravalli hills, Faridabad', author: 'Sumitgupta02sg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'greater-noida-west': { file: 'Greater_Noida_at_night.jpg', alt: 'Greater Noida at night', caption: 'Greater Noida at night', author: 'Aasim311', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  'greater-noida': { file: 'Panoramic_view_of_Greater_Noida.jpg', alt: 'Panoramic view of Greater Noida', author: 'Him2586', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
};
for (const c of CITIES) if (CITY_PHOTOS[c.slug]) c.photo = { ...CITY_PHOTOS[c.slug], src: `/assets/cities/${c.slug}.webp`, sm: `/assets/cities/${c.slug}-sm.webp`, page: `https://commons.wikimedia.org/wiki/File:${CITY_PHOTOS[c.slug].file}` };
