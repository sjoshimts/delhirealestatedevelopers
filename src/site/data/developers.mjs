// Every fact below was checked on the date in `verifiedOn` against the source listed.
// A field set to null renders as "To be confirmed". Never fill a field from memory.
const blank = (slug, name, extra = {}) => ({
  slug, name, officialSite: null, listed: null, hq: null, founded: null,
  opener: null, cities: [], projects: [], news: [], sources: [], verifiedOn: null, featured: false, ...extra,
});
const CHECKED = '2026-12-09';
const ME = 'https://maxestates.in';
const meSrc = (path) => ME + path;

const maxProjects = [
  { slug: 'estate-105', name: 'Estate 105', city: 'noida', sector: 'Sector 105, Noida-Greater Noida Expressway', type: 'Residential',
    rera: 'UPRERAPRJ529777/03/2026', reraBody: 'up', config: '4 bedroom, duplex, townhouse and sky villa residences',
    launchDate: '2026-03-19', launchSource: meSrc('/residential-projects/noida/estate-105'),
    price: { text: 'From ₹10.51 Cr (4 bedroom units)', asOf: CHECKED },
    extra: [['Promoter', 'Max Estates Noida Private Limited'], ['Promoter registration', 'UPRERAPRM437118'], ['Amenities', 'Over 72,000 sq. ft.'], ['Green rating', 'IGBC Platinum pre-certified']],
    source: meSrc('/residential-projects/noida/estate-105') },
  { slug: 'estate-128', name: 'Estate 128', city: 'noida', sector: 'Sector 128, Noida', type: 'Residential',
    rera: 'UPRERAPRJ446459', reraBody: 'up', config: '4 and 5 bedroom residences, townhouses and sky villas',
    extra: [['Promoter registration', 'UPRERAPRM235248'], ['Phase II registration', 'UPRERAPRJ294911/12/2024'], ['Unit sizes', '2,378 to 2,841 sq. ft. (221 to 264 sq. m.)'], ['Clubhouse', 'About 46,000 sq. ft.']],
    source: meSrc('/residential-projects/noida-residential-projects/estate-128') },
  { slug: 'max-one', name: 'Max One', city: 'noida', sector: null, type: 'Residential',
    rera: 'UPRERAPRJ9759', reraBody: 'up', config: 'Bare-shell homes of about 10,000 sq. ft.',
    extra: [['Name on RERA record', 'Delhi One Tower B, FS Hotel, Resi 1,2,3 and Retail'], ['Promoter registration', 'UPRERAPRM9075']],
    source: meSrc('/residential-projects/noida-residential-projects/max-one') },
  { slug: 'estate-360', name: 'Estate 360', city: 'gurugram', sector: 'Sector 36A, Dwarka Expressway', type: 'Residential',
    rera: 'RC/REP/HARERA/GGM/860/592/2024/87', reraBody: 'hreraGgm', reraUrl: 'https://haryanarera.gov.in/view_project/searchprojectDetail/2993',
    config: '3 and 4 bedroom residences',
    extra: [['Promoter', 'Max Estates Gurgaon Limited'], ['RERA registration date', '16 Aug 2024']],
    source: meSrc('/residential-projects/gurgaon/estate-360') },
  { slug: 'estate-361', name: 'Estate 361', city: 'gurugram', sector: 'Sector 36A, Dwarka Expressway', type: 'Residential',
    rera: 'RC/REP/HARERA/GGM/1012/744/2025/115', reraBody: 'hreraGgm', config: '3 and 4 bedroom residences and double-storey penthouses',
    extra: [['Green areas', '2,50,000+ sq. ft. as stated by the developer']],
    source: meSrc('/residential-projects/gurgaon/estate-361') },
  { slug: 'the-terraces', name: 'The Terraces at Estate 361', city: 'gurugram', sector: 'Sector 36A, Dwarka Expressway', type: 'Residential',
    rera: 'RC/REP/HARERA/GGM/1012/744/2025/115', reraBody: 'hreraGgm', config: '1.5 and 2 bedroom homes, 2 bedroom loft',
    source: meSrc('/residential-projects/gurgaon/the-terraces') },
  { slug: 'the-bungalows', name: 'The Bungalows', city: 'gurugram', sector: 'Sector 59', type: 'Residential',
    rera: 'RC/REP/HARERA/GGM/1099/831/2026/71', reraBody: 'hreraGgm', config: '4 and 4.5 bedroom residences, townhouses and penthouses',
    launchDate: '2026-11-15', launchSource: 'https://www.equitybulls.com/news/378999/max-estates-the-bungalows-reimagines-luxury-living-through-privacy-led-architect',
    price: { text: 'From ₹15 Cr', asOf: '2026-12-10' },
    extra: [['Homes', '243 across two towers'], ['Site', 'About 7.25 acres, near Golf Course Extension Road'], ['RERA registration dated', '6 November 2026'],
      ['Open space', '5.4 acres, as stated by the developer'], ['Phase 1', 'All 131 homes sold, per the company (23 November 2026)'],
      ['Design team', 'Morphogenesis (architecture), Craig Kaplan Architects (design advisors), Oracles Landscape, Studio IAAD (interiors)']],
    source: meSrc('/residential-projects/gurgaon/the-bungalows') },
  { slug: 'max-towers', name: 'Max Towers', city: 'noida', sector: 'Sector 16B', type: 'Commercial',
    config: 'Office space for lease, 21 floors', extra: [['Space', 'About 0.6 million sq. ft.'], ['Green rating', 'LEED Platinum certified']],
    source: meSrc('/commercial-projects/noida/max-towers') },
  { slug: 'max-square', name: 'Max Square', city: 'noida', sector: 'Sector 129, Noida-Greater Noida Expressway', type: 'Commercial',
    config: 'Office space for lease', extra: [['Floor plate', 'About 53,551 sq. ft.']],
    source: meSrc('/commercial-projects/noida/max-square') },
  { slug: 'max-square-two', name: 'Max Square Two', city: 'noida', sector: 'Sector 129', type: 'Commercial',
    config: 'Office space for lease', extra: [['Campus (with Max Square)', 'About 6.6 acres, about 1.6 million sq. ft.']],
    source: meSrc('/commercial-projects/delhi/max-square-two') },
  { slug: 'max-house', name: 'Max House', city: 'delhi', sector: 'Okhla', type: 'Commercial',
    config: 'Office space for lease', extra: [['Campus', 'About 1.8 acres'], ['Floor plate', 'About 13,000 sq. ft.']],
    source: meSrc('/commercial-projects/delhi/max-house') },
  { slug: 'max-district', name: 'Max District', city: 'gurugram', sector: 'Sector 65, Golf Course Extension Road', type: 'Commercial',
    config: 'Office campus across two towers', source: meSrc('/commercial-projects/gurugram/max-district') },
];

export const DEVELOPERS = [
  blank('max-estates', 'Max Estates', {
    featured: true,
    officialSite: 'https://maxestates.in/',
    listed: { exchange: 'NSE and BSE', symbol: 'MAXESTATES (NSE), 544008 (BSE)' },
    hq: 'Max House, Okhla, New Delhi',
    founded: '2016',
    cities: ['noida', 'gurugram', 'delhi'],
    tagline: 'Residential and office projects in Noida, Gurugram and New Delhi',
    opener: 'Max Estates was established in 2016 and is listed on the NSE and BSE. In Delhi NCR it builds residential projects in Noida and on Dwarka Expressway in Gurugram, including Estate 128, Estate 105, Estate 360 and Estate 361, and runs office campuses such as Max Towers and Max Square in Noida and Max House in Okhla, New Delhi.',
    projects: maxProjects,
    news: [{
      slug: 'max-estates-launches-estate-105-noida', title: 'Max Estates launches Estate 105 on Noida-Greater Noida Expressway', date: '2026-03-19',
      summary: 'Residential project in Sector 105, Noida, registered with UP RERA as UPRERAPRJ529777/03/2026.',
      body: [
        'Max Estates launched Estate 105, a residential project in Sector 105, Noida, on the Noida-Greater Noida Expressway. The developer lists the launch date as 19 March 2026.',
        'The project is registered with the Uttar Pradesh Real Estate Regulatory Authority under registration number UPRERAPRJ529777/03/2026. The promoter is Max Estates Noida Private Limited (promoter registration UPRERAPRM437118).',
        'According to the developer, homes include 4 bedroom units, duplexes, townhouses and sky villas, with four residences on each floor and over 72,000 sq. ft. of amenities. The project is IGBC Platinum pre-certified. The developer lists 4 bedroom units from ₹10.51 crore.',
        'Estate 105 is Max Estates\' second residential project in Noida after Estate 128 in Sector 128.',
      ],
      project: 'estate-105', city: 'noida',
      sources: [{ label: 'Estate 105 project page, maxestates.in', url: meSrc('/residential-projects/noida/estate-105'), accessed: CHECKED }, { label: 'UP RERA portal', url: 'https://www.up-rera.in/', accessed: CHECKED }],
    }],
    sources: [
      { label: 'Max Estates official website', url: 'https://maxestates.in/', accessed: CHECKED },
      { label: 'Estate 360 record, HRERA Gurugram', url: 'https://haryanarera.gov.in/view_project/searchprojectDetail/2993', accessed: CHECKED },
      { label: 'Max Estates Limited on NSE (MAXESTATES)', url: 'https://www.zerodha.com/markets/stocks/NSE/MAXESTATES/', accessed: CHECKED },
      { label: 'Max Estates Limited on BSE (544008)', url: 'https://stockanalysis.com/quote/bom/544008/company', accessed: CHECKED },
    ],
    verifiedOn: CHECKED,
  }),
  blank('dlf', 'DLF', { officialSite: 'https://www.dlf.in/', listed: { exchange: 'NSE and BSE', symbol: 'DLF (NSE), 532868 (BSE)' },
    sources: [{ label: 'DLF official website', url: 'https://dlf.in/about-us', accessed: CHECKED }, { label: 'DLF on BSE', url: 'https://bseindia.com/stock-share-price/dlf-ltd/dlf/532868/corp-information', accessed: CHECKED }] }),
  blank('godrej-properties', 'Godrej Properties', { officialSite: 'https://www.godrejproperties.com/',
    sources: [{ label: 'Godrej Properties official website', url: 'https://www.godrejproperties.com/know-us/about', accessed: CHECKED }] }),
  blank('m3m', 'M3M India', { officialSite: 'https://m3mindia.com/', listed: false,
    sources: [{ label: 'M3M India official website', url: 'https://m3mindia.com/about-us.php', accessed: CHECKED }] }),
  blank('signature-global', 'Signature Global', { listed: { exchange: 'NSE and BSE', symbol: 'SIGNATURE (NSE), 543990 (BSE)' },
    sources: [{ label: 'Signatureglobal (India) Limited on NSE', url: 'https://zerodha.com/markets/stocks/NSE/SIGNATURE/', accessed: CHECKED }] }),
  blank('tata-housing', 'Tata Housing', { officialSite: 'https://www.tatahousing.com/',
    sources: [{ label: 'Tata Housing official website', url: 'https://www.tatahousing.com/board-of-directors', accessed: CHECKED }] }),
  blank('sobha', 'Sobha', { officialSite: 'https://www.sobha.com/',
    sources: [{ label: 'Sobha official website', url: 'https://sobha.com/', accessed: CHECKED }] }),
  blank('lodha', 'Lodha', { officialSite: 'https://www.lodhagroup.com/',
    sources: [{ label: 'Lodha official website', url: 'https://www.lodhagroup.com/our-story', accessed: CHECKED }] }),
  blank('tata-realty', 'Tata Realty and Infrastructure', { officialSite: 'https://tatarealty.in/',
    sources: [{ label: 'Tata Realty and Infrastructure official website', url: 'https://tatarealty.in/about-us', accessed: CHECKED }] }),
  blank('birla-estates', 'Birla Estates', {
    sources: [{ label: 'Aditya Birla Real Estate on adityabirla.com', url: 'https://www.adityabirla.com/businesses/companies/aditya-birla-real-estate/', accessed: CHECKED }] }),
  blank('emaar-india', 'Emaar India', { officialSite: 'https://in.emaar.com/en/',
    sources: [{ label: 'Emaar India official website', url: 'https://in.emaar.com/en/', accessed: CHECKED }] }),
  blank('experion', 'Experion Developers'),
  blank('smartworld', 'Smartworld Developers'),
  blank('elan', 'Elan Group'),
  // whiteland.co.in is run by a channel partner (it says so in its disclaimer), so it is not used as the official site.
  blank('whiteland', 'Whiteland Corporation'),
];

// Logos supplied by the site owner (assets/logos/). Width and height are the file's pixel size.
const LOGOS = { 'birla-estates': [421, 200], dlf: [520, 187], 'emaar-india': [512, 200], 'godrej-properties': [520, 107], lodha: [520, 82],
  m3m: [406, 200], 'max-estates': [418, 200], 'signature-global': [520, 135], sobha: [172, 200], 'tata-realty': [298, 16] };
for (const d of DEVELOPERS) if (LOGOS[d.slug]) d.logo = { src: `/assets/logos/${d.slug}.webp`, w: LOGOS[d.slug][0], h: LOGOS[d.slug][1] };


// Company details taken from each developer's own website on the date shown. Figures and claims are the
// developer's own statements and are labelled that way on the page. Nothing here is estimated.
const PROFILES = {
  'max-estates': {
    tagline: 'Work Well and Live Well',
    purpose: 'Enhance quality of life through spaces we create.',
    parent: 'Max Group',
    legalName: 'Max Estates Limited',
    about: [
      'Max Estates Limited is the real estate arm of Max Group, the business group founded by Analjit Singh whose other interests include life insurance and senior care. The company was set up in 2016 and builds Grade A commercial and residential developments in Delhi NCR.',
      'Its stated approach is wellness real estate: buildings planned around fresh air, water quality, green design, safety and community, under the philosophy it calls Work Well for offices and Live Well for homes. The company says all of its buildings have been developed with green building strategies and hold LEED or IGBC certification.',
    ],
    segments: [
      ['Commercial: Work Well', 'Grade A office campuses for lease: Max Towers and Max Square in Noida, Max Square Two on the Noida-Greater Noida Expressway, Max House in Okhla, New Delhi, and Max District on Golf Course Extension Road, Gurugram.'],
      ['Residential: Live Well', 'Homes in Noida (Estate 128, Estate 105, Max One) and on Dwarka Expressway and Sector 59 in Gurugram (Estate 360, Estate 361, The Terraces, The Bungalows).'],
      ['Outside Delhi NCR', '222 Rajpur in Dehradun, a community of 22 villas next to the Malsi forest, which the company describes as its first boutique development.'],
    ],
    milestones: [
      ['2016 to 2018', 'Company set up. 222 Rajpur in Dehradun launched as its first development.'],
      ['2018 to 2021', 'Strategy narrowed to one region, Delhi NCR, with commercial real estate as the lead asset class. Max Towers and Max House completed and fully leased, according to the company.'],
      ['2022 onwards', 'Land parcels acquired across Delhi NCR in several asset classes, and residential launches in Noida and Gurugram.'],
    ],
    leadership: [
      ['Analjit Singh', 'Founder and Chairman, Max Group; Chairman, Max Estates'],
      ['Sahil Vachani', 'Vice Chairman and Managing Director, Max Estates Limited'],
      ['Niten Malhan', 'Independent Director'],
      ['Jillian Leigh Moo-Young', 'Non-Executive Director'],
    ],
    values: [['Sevabhav', 'A culture of service and helpfulness.'], ['Excellence', 'Bringing in experts to deliver the best solution.'], ['Credibility', 'Words matched by actions.']],
    philosophy: ['Empathetic hospitality', 'Environmental harmony', 'Generosity of space and time', 'Intentional design', 'Inclusivity', 'Peace of mind', 'Belonging', 'Sustainability'],
    awards: [
      ['Excellence in Sustainable and Wellness-Focused Real Estate', 'ET NOW Realty Awards', '2026'],
      ['Iconic Brand of India', 'ET Edge Iconic Brands of India', '2026'],
      ['Commercial Project of the Year: Max Square', 'GRI Awards Real Estate India', '2025'],
      ['International Safety Award: Max Towers and Max House', 'British Safety Council', '2025'],
      ['High-end Residential Project of the Year: Estate 360', 'ET Realty Awards', '2025'],
      ['Real Estate Company of the Year, North', 'Construction Week', '2024'],
      ['Commercial Project of the Year: Max House', 'RICS', '2024'],
    ],
    sources: [
      { label: 'About Max Estates', url: 'https://maxestates.in/about' },
      { label: 'Leadership team', url: 'https://maxestates.in/leadership-team' },
      { label: 'Our philosophy', url: 'https://maxestates.in/our-philosophy' },
      { label: 'Sustainability', url: 'https://maxestates.in/sustainability' },
    ],
  },
  dlf: {
    about: ['DLF was founded in 1946 by Chaudhary Raghvendra Singh. Its website says it developed 22 urban colonies in Delhi between 1950 and 1964 and today has property across 15 states and 24 cities. It works in homes, offices, retail and hospitality.'],
    segments: [['Business lines', 'Homes, offices, retail and hospitality, as listed on its website.']],
    leadership: [['Rajiv Singh', 'Chairman'], ['Dr. Kushal Pal Singh', 'Chairman Emeritus']],
    founded: '1946',
    sources: [{ label: 'DLF: About us', url: 'https://dlf.in/about-us' }],
  },
  m3m: {
    about: ['M3M India was founded in 2010 and is based in Gurugram, with its corporate office at M3M International Financial Center on Golf Course Road (Extension). Its website lists residential, retail, office, serviced apartment and leasing businesses, and states 43 completed projects covering 20 million sq. ft.'],
    segments: [['Business lines', 'Residential, retail, offices, serviced apartments, leasing and master development, as listed on its website.']],
    leadership: [['Basant Bansal', 'Founder Chairman'], ['Roop Bansal', 'Promoter'], ['Pankaj Bansal', 'Promoter']],
    founded: '2010', hq: '41st Floor, Tower 1, M3M International Financial Center, Golf Course Road (Extn.), Gurugram',
    sources: [{ label: 'M3M India: About us', url: 'https://m3mindia.com/about-us.php' }],
  },
  'godrej-properties': {
    tagline: 'Crafting Joy',
    about: ['Godrej Properties is the real estate company of the Godrej Group. Its website describes its purpose as crafting joy, lists residential, commercial and plotted developments, and names Delhi, Gurugram, Noida, Greater Noida, Sonipat and Faridabad among its locations.'],
    segments: [['Business lines', 'Residential, commercial and plotted developments.']],
    sources: [{ label: 'Godrej Properties: About', url: 'https://www.godrejproperties.com/know-us/about' }],
  },
  'tata-realty': {
    purpose: 'Inspiring progress by building spaces responsibly and nurturing communities.',
    parent: 'Tata Sons',
    about: ['Tata Realty and Infrastructure was set up in 2007 and is a wholly owned subsidiary of Tata Sons. It mainly develops commercial real estate, with Intellion as its office brand. In Gurugram its website lists Intellion Park and Intellion Edge.'],
    segments: [['Business lines', 'Commercial offices under the Intellion brand, and selected residential projects outside NCR.']],
    founded: '2007',
    sources: [{ label: 'Tata Realty: About us', url: 'https://tatarealty.in/about-us' }],
  },
  lodha: {
    about: ['Lodha is a Mumbai-origin developer with a stated legacy of more than 40 years. Its website lists residential and commercial businesses, including offices, retail and industrial parks, and names Delhi NCR among its markets alongside London, Mumbai, Pune and Bengaluru.'],
    segments: [['Business lines', 'Residential, offices, retail, industrial and logistics parks, and hospitality.']],
    sources: [{ label: 'Lodha: Our story', url: 'https://www.lodhagroup.com/our-story' }],
  },
  sobha: {
    about: ['Sobha Limited was founded in 1995 by PNC Menon and is listed on the BSE and NSE. It builds residential, commercial and contracting projects. In Delhi NCR its website lists projects in Gurugram, including Sobha City, International City, Sobha Altus and Sobha Crescent, and in Greater Noida, including Sobha Aurum and Sobha Rivana.'],
    segments: [['Business lines', 'Residential, commercial and contracting, with in-house manufacturing.']],
    founded: '1995', listed: { exchange: 'NSE and BSE', symbol: null },
    leadership: [['PNC Menon', 'Founder']],
    sources: [{ label: 'Sobha: company information', url: 'https://sobha.com/llms.txt' }],
  },
  'emaar-india': {
    parent: 'Emaar Properties PJSC',
    about: ['Emaar India Limited is part of the Dubai-based Emaar group. Its website describes three areas of work, residential, commercial and lifestyle, and lists Gurugram projects including Emaar Business District, Palm Hills, Marbella, Emerald Hills, Gurgaon Greens and Urban Ascent.'],
    segments: [['Business lines', 'Residential and commercial, each listed as ongoing and completed.']],
    sources: [{ label: 'Emaar India', url: 'https://in.emaar.com/en/' }],
  },
  'tata-housing': {
    about: ['Tata Housing is a Tata group residential developer. Its website lists Gurgaon Gateway, La Vida, Primanti and Raisina Residency in Gurugram, and New Haven in Bahadurgarh.'],
    leadership: [['Dr. Praveer Sinha', 'Chairman'], ['Gaurav Jain', 'CEO and Managing Director']],
    sources: [{ label: 'Tata Housing: Board of directors', url: 'https://www.tatahousing.com/board-of-directors' }],
  },
  'signature-global': {
    checked: '2026-12-10', officialSite: 'https://www.signatureglobal.in/',
    legalName: 'Signature Global (India) Limited',
    purpose: 'A world where everyone can own a home that offers true value for money.',
    about: [
      'Signature Global was founded in 2014 and is based in Gurugram. It began in affordable housing, moved into mid-income homes in 2017 and premium group housing in 2024, and has been listed on the BSE and NSE since 2023.',
      'The company says it had delivered 19.2 million sq. ft. of real estate by Q1 FY27, and puts its share of the NCR market for homes priced INR 2 to 5 crore at about 13 per cent, and about 20 per cent in Gurugram. These are its own estimates.',
    ],
    segments: [
      ['Residential', 'Affordable, mid-income and premium group housing, mainly in Gurugram.'],
      ['Townships', 'Township developments in Sohna and the Manesar corridor.'],
      ['Commercial', 'A joint venture with RMZ Group, announced in Q4 FY26.'],
      ['Branded residences', 'A collaboration with Tonino Lamborghini in Sector 71, Gurugram, announced in Q1 FY27.'],
    ],
    milestones: [
      ['2014', 'Founded, starting with affordable housing.'],
      ['2017', 'Expanded into mid-income housing.'],
      ['2023', 'Listed on the BSE and NSE.'],
      ['2024', 'Entered premium group housing; five premium projects launched from 2024 to FY26.'],
      ['FY26 to FY27', 'Commercial joint venture with RMZ Group and branded residences with Tonino Lamborghini.'],
    ],
    leadership: [['Pradeep Kumar Aggarwal', 'Founder and Chairman'], ['Lalit Kumar Aggarwal', 'Co-Founder and Vice Chairman'], ['Ravi Aggarwal', 'Co-Founder and Managing Director'], ['Devender Aggarwal', 'Co-Founder and Joint Managing Director'], ['Rajat Kathuria', 'Chief Executive Officer'], ['Sanjeev Kumar Sharma', 'Chief Financial Officer']],
    awards: [['GRESB debut: overall score 84, and 100 in Leadership and Governance', 'GRESB', '2025']],
    founded: '2014', hq: 'Gurugram, Haryana',
    sources: [{ label: 'Signature Global: About', url: 'https://www.signatureglobal.in/about', accessed: '2026-12-10' }, { label: 'Signature Global: Leadership', url: 'https://signatureglobal.in/leadership', accessed: '2026-12-10' }],
  },
  smartworld: {
    checked: '2026-12-10', officialSite: 'https://smartworlddevelopers.com/',
    tagline: 'The Future of Real Estate',
    legalName: 'Smartworld Developers Pvt. Ltd.',
    purpose: 'To be amongst the top 5 real estate organisations in terms of value, professionalism, corporate governance and delivery timelines.',
    about: [
      'Smartworld Developers was set up in 2021 and is based in Gurugram, with its office at M3M International Financial Center, Sector 66. It describes itself as a new-age real estate brand that combines promoter-led decision making with professional management.',
      'Its website lists ten projects, seven residential and three commercial or retail, in Gurugram and Noida, under a Live, Work, Play approach.',
    ],
    segments: [['Residential', 'Apartments and residences in Gurugram and Noida, including Smartworld One DXP on Dwarka Expressway and Elie Saab Residences in Sector 98, Noida.'], ['Commercial and retail', 'Three commercial or retail projects, as listed on its website.']],
    founded: '2021', hq: '14th Floor, Tower 2, M3M International Financial Center, Sector 66, Gurugram 122002',
    sources: [{ label: 'Smartworld Developers: About us', url: 'https://smartworlddevelopers.com/about-us', accessed: '2026-12-10' }],
  },
  experion: {
    checked: '2026-12-10', officialSite: 'https://www.experion.co/',
    tagline: 'The Positive Side Of Life',
    parent: 'Experion Holding Pte. Limited, Singapore (AT Holdings group)',
    purpose: 'Delivering positive, engaging and memorable experiences to our patrons and partners.',
    about: [
      'Experion Developers is an FDI-funded real estate developer and a subsidiary of Experion Holding Pte. Limited, Singapore, the real estate investing arm of the AT Holdings group. It started its India business in 2006.',
      'In Delhi NCR its website lists The Trillion (Sector 48), Windchants and Windchants Nova (Sector 112), The Westerlies and The Heartsong (Sector 108), Milestone Experion Centre (Sector 15 Part II) and HUB @ 108 in Gurugram, and Experion Saatori (Sector 151) and Experion Elements (Sector 45) in Noida.',
    ],
    segments: [['Residential', 'Apartments, villas and plotted developments in Gurugram and Noida.'], ['Commercial', 'Offices and SCO plots, including Milestone Experion Centre and HUB @ 108 in Gurugram.'], ['Townships', 'Integrated townships, including Experion Capital in Lucknow.']],
    awards: [
      ['Grohe Hurun India Industry Achievement Award in Real Estate, Pioneering Integrated Townships', 'Hurun India', '2025'],
      ['Plotted Development Project (Completed: North)', 'ET Real Estate Awards', '2025'],
      ['Design Project of the Year', 'Realty Plus', '2019'],
      ['GRIHA 5 star provisional certificate, Milestone Experion Centre', 'GRIHA', '2018'],
      ['Best Apartment India', 'Asia Pacific Property Awards', '2014'],
    ],
    hq: '8th Floor, Wing B, Milestone Experion Centre, Sector 15 Part 2, Gurugram 122001',
    sources: [{ label: 'Experion Developers: About us', url: 'https://www.experion.co/about-us', accessed: '2026-12-10' }, { label: 'Experion Developers: home page', url: 'https://www.experion.co/', accessed: '2026-12-10' }],
  },
  'birla-estates': {
    checked: '2026-12-10', officialSite: 'https://www.birlaestates.com/',
    tagline: 'Birla Estates takes forward the Birla legacy of excellence in real estate',
    parent: 'Aditya Birla Real Estate Limited (Aditya Birla Group)',
    purpose: 'We will transform the perception of the Indian real estate sector.',
    about: [
      'Birla Estates Private Limited is the real estate company of the Aditya Birla Group, held by Aditya Birla Real Estate Limited (formerly Century Textiles and Industries). The group entered real estate in 2016. The company is based in Mumbai, with regional offices in NCR, Bangalore and Pune.',
      'It builds premium and higher mid-income homes, describes its design approach as LIFEDESIGNED, and has two Grade A office buildings in Worli, Mumbai. In Gurugram, Birla Arika in Sector 31-32A is registered with HRERA Gurugram.',
    ],
    segments: [['Residential', 'Premium and higher mid-income housing, with more than 10 lakh sq. m. under development, as stated by the company.'], ['Commercial', 'Two Grade A office buildings in Worli, Mumbai, with about 6 lakh sq. ft. of leasable area.']],
    hq: 'Mumbai',
    sources: [{ label: 'Birla Estates: Our organisation', url: 'https://birlaestates.com/organisation.aspx', accessed: '2026-12-10' }, { label: 'Birla Arika record, HRERA Gurugram', url: 'https://haryanarera.gov.in/view_project/searchprojectDetail/3235', accessed: '2026-12-10' }],
  },
};
for (const d of DEVELOPERS) {
  const p = PROFILES[d.slug]; if (!p) continue;
  const { founded, hq, listed, officialSite, sources = [], checked, ...rest } = p;
  if (officialSite && !d.officialSite) d.officialSite = officialSite;
  d.profile = rest;
  if (founded && !d.founded) d.founded = founded;
  if (hq && !d.hq) d.hq = hq;
  if (listed && !d.listed) d.listed = listed;
  const have = new Set(d.sources.map((s) => s.url));
  for (const s of sources) if (!have.has(s.url)) d.sources.push({ accessed: '2026-12-09', ...s });
  if (!d.verifiedOn) d.verifiedOn = p.checked || '2026-12-09';
}

// Projects of other developers, taken from their HRERA Gurugram registration pages on the date shown.
// Only projects whose registration is approved on the portal are listed. Fields the portal does not show stay empty.
const HR = (id) => `https://haryanarera.gov.in/view_project/searchprojectDetail/${id}`;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = (t) => { const [d, m, y] = t.split(' '); return `${y}-${String(MONTHS.indexOf(m) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`; };
const hr = (slug, name, sector, type, rera, regDate, promoter, id, extra = {}) => ({ registered: iso(regDate),
  slug, name, city: 'gurugram', sector, type, rera, reraBody: 'hreraGgm', reraUrl: HR(id), config: null, checked: '2026-12-10',
  extra: [['Promoter (as registered)', promoter], ['Registration dated', regDate], ...(extra.extra || [])],
  source: extra.source || HR(id), sourceLabel: extra.sourceLabel || null,
  ...(extra.config ? { config: extra.config } : {}), ...(extra.price ? { price: extra.price } : {}),
});
const MORE_PROJECTS = {
  dlf: [hr('privana-enclave', 'Privana Enclave', 'Sector 76/77', 'Residential', 'GGM/1079/811/2026/51', '23 July 2026', 'DLF Limited', 4114, { extra: [['Format', 'Residential plotted colony, Phase VII (per HRERA)']] })],
  'godrej-properties': [
    hr('godrej-sora', 'Godrej Sora', 'Sector 53, Urban Estate II (site GH-21)', 'Residential', 'GGM/976/708/2025/79', '25 August 2025', 'Godrej Properties Limited', 3510, { source: 'https://www.godrejproperties.com/gurugram/residential/godrej-sora', extra: [['Site', 'Group housing site GH-21 (per HRERA)']] }),
    hr('godrej-samaris', 'Godrej Samaris', 'Sector 53, Urban Estate (site GH-24)', 'Residential', 'GGM/1059/791/2026/31', '4 May 2026', 'Godrej Properties Limited', 4069, { source: 'https://godrejproperties.com/gurugram/residential/godrej-samaris', extra: [['Site', 'Group housing site GH-24 (per HRERA)']] }),
  ],
  'signature-global': [
    hr('sarvam-dxp-estate', 'Sarvam at DXP Estate', 'Sector 37D, Village Gadauli Kalan', 'Residential', 'GGM/1008/740/2025/111', '7 November 2025', 'Signatureglobal Homes Limited', 3750),
    hr('cloverdale-spr', 'Cloverdale SPR', 'Sector 71, Village Faizalpur Jharsa', 'Residential', 'GGM/955/687/2025/58', '10 June 2025', 'Signatureglobal (India) Limited', 3498, { source: 'https://www.signatureglobal.in/cloverdale-spr/' }),
    hr('spectrum-square', 'Spectrum Square', 'Village Sidhrawali, NH 8', 'Commercial', 'GGM/961/693/2025/64', '27 June 2025', 'Signatureglobal (India) Limited', 3351, { extra: [['Part of', 'The City of Colors NH 8 (per HRERA)']] }),
  ],
  experion: [hr('the-trillion', 'The Trillion', 'Sector 48 (plot GH3)', 'Residential', 'GGM/911/643/2025/14', '11 February 2025', 'Experion Developers Private Limited', 3155)],
  smartworld: [hr('smartworld-sky-arc', 'Smartworld Sky Arc', 'Sector 69', 'Residential', 'GGM/878/610/2024/105', '11 October 2024', 'Riverday Infrastructure Private Limited', 3075)],
  sobha: [
    hr('sobha-aranya-phase-1', 'Sobha Aranya Phase 1', 'Sector 80, Village Naurangpur', 'Residential', 'GGM/808/540/2024/35', '1 April 2024', 'Sobha Limited', 2820, { source: 'https://www.sobha.com/delhi-ncr/sobha-aranya-flats-sector-80-karma-lakelands/' }),
    hr('sobha-crescent-phase-1', 'Sobha Crescent Phase 1', 'Sector 63A, Village Behrampur', 'Residential', 'GGM/1054/786/2026/26', '3 April 2026', 'Sobha Limited', 3992, { source: 'https://www.sobha.com/delhi-ncr/sobha-crescent-sector-63a-gurgaon/' }),
  ],
  'emaar-india': [
    hr('serenity-hills-phase-2', 'Serenity Hills Phase 2', 'Sector 86', 'Residential', 'GGM/994/726/2025/97', '16 October 2025', 'Emaar India Limited', 3690, { source: 'https://in.emaar.com/en/properties/emaar-serenity-hills/' }),
    hr('urban-ascent', 'Urban Ascent', 'Sector 112', 'Residential', 'GGM/898/630/2025/01', '8 January 2025', 'Emaar India Limited', 3218),
  ],
  'birla-estates': [hr('birla-arika', 'Birla Arika', 'Sector 31-32A', 'Residential', 'GGM/914/646/2025/17', '20 February 2025', 'Birla Estates Private Limited', 3235, { source: 'https://birlaestates.com/birla-arika-gurugram', config: '4 bedroom residences', price: { text: 'From ₹11.96 Cr, excluding GST and charges', asOf: '2026-12-10' }, extra: [['Land', 'About 13.275 acres, as stated by the developer']] })],
  elan: [
    hr('elan-the-emperor', 'Elan The Emperor', 'Sector 106, Village Pawala Khusrupur', 'Residential', 'GGM/902/634/2025/05', '17 January 2025', 'Elan Avenue Limited', 3157, { extra: [['Licence', 'Group housing colony (per HRERA)']] }),
    hr('elan-the-statement', 'Elan The Statement', 'Sector 49', 'Residential', 'GGM/1022/754/2025/125', '12 December 2025', 'Elan Enclave Private Limited', 3720),
  ],
  whiteland: [
    hr('urban-resort-phase-4', 'Urban Resort Phase 4', 'Sector 103, Revenue Estate of Dhanwapur', 'Residential', 'GGM/949/681/2025/52', '16 May 2025', 'Whiteland Corporation Pvt. Ltd.', 3423),
    hr('urban-resort-phase-6', 'Urban Resort Phase 6', 'Sector 103, Revenue Estate of Dhanwapur', 'Residential', 'GGM/950/682/2025/53', '16 May 2025', 'Whiteland Corporation Pvt. Ltd.', 3440),
  ],
};
for (const d of DEVELOPERS) {
  const more = MORE_PROJECTS[d.slug]; if (!more) continue;
  d.projects.push(...more);
  if (!d.cities.includes('gurugram')) d.cities.push('gurugram');
  const have = new Set(d.sources.map((s) => s.url));
  for (const p of more) if (!have.has(p.reraUrl)) d.sources.push({ label: `${p.name} record, HRERA Gurugram`, url: p.reraUrl, accessed: p.checked });
  if (!d.verifiedOn) d.verifiedOn = '2026-12-10';
}
