// Ranked lists and sector guides. Rankings follow the stated criterion only; the featured
// developer box sits above each list and is not part of the ranking.
import { DEVELOPERS } from './developers.mjs';
const A = '2026-12-10';
const PTI = { label: 'PTI report on FY26 sales bookings of 28 listed developers, compiled from investor presentations (24 June 2026)', url: 'https://hdfcsky.com/news/indias-top-realtors-sell-rs-1-95-lakh-cr-homes-in-fy26', accessed: A };
const HR = (id) => `https://haryanarera.gov.in/view_project/searchprojectDetail/${id}`;
const fmt = (n) => n.toLocaleString('en-IN');
const L = (href, text) => `<a href="${href}">${text}</a>`;

// FY26 (April 2025 to March 2026) sales bookings in ₹ crore, from the PTI compilation above.
const FY26 = { godrej: 34171, prestige: 30024, lodha: 20530, dlf: 20143, signature: 8250, abrel: 8136, sobha: 8135, brigade: 7424, puravankara: 7407, oberoi: 5447, max: 5305, kalpataru: 5280, embassy: 4631, keystone: 4022, mahindra: 3405, ashiana: 2421, tarc: 1373, eldeco: 744 };

// Evidence that each developer has a residential project in the area.
const EV = {
  godrej: [L('/developers/godrej-properties/godrej-sora/', 'Godrej Sora'), 'Sector 53, Gurugram'],
  godrejNoida: ['Godrej Woods (UP RERA UPRERAPRJ704730, as listed by the developer)', 'Sector 43, Noida', 'https://www.godrejproperties.com/about/noida/residential/godrej-woods'],
  prestige: ['The Prestige City (Oakwood, Mulberry, Mayflower)', 'Indirapuram Extension, Ghaziabad', 'https://www.outlookbusiness.com/corporate/prestige-group-launches-620-homes-worth-2200-cr-for-sales-in-ghaziabad'],
  dlf: [L('/developers/dlf/privana-enclave/', 'Privana Enclave'), 'Sector 76/77, Gurugram'],
  signature: [L('/developers/signature-global/sarvam-dxp-estate/', 'Sarvam DXP Estate'), 'Sector 37D, Gurugram'],
  abrel: [L('/developers/birla-estates/birla-arika/', 'Birla Arika'), 'Sectors 31-32A, Gurugram'],
  sobha: [L('/developers/sobha/sobha-aranya-phase-1/', 'Sobha Aranya Phase 1'), 'Sector 80, Gurugram'],
  oberoi: ['Three Sixty North (HRERA GGM/1073/805/2026/45)', 'Sector 58, Gurugram', HR(4127)],
  max: [L('/developers/max-estates/the-bungalows/', 'The Bungalows'), 'Sector 59, Gurugram'],
  maxNoida: [L('/developers/max-estates/estate-105/', 'Estate 105') + ' and ' + L('/developers/max-estates/estate-128/', 'Estate 128'), 'Sectors 105 and 128, Noida'],
  embassy: ['Enigma (delivered; developed as Indiabulls Real Estate)', 'Gurugram', 'https://www.rprealtyplus.com/news-views/embassy-delivers-six-long-stalled-legacy-projects-to-3000-families-122100.html'],
  mahindra: ['Luminare Phase 1 (HRERA 47 of 2017)', 'Sector 59, Gurugram', HR(1128)],
  ashiana: ['Ashiana Amarah Phase 6 (HRERA GGM/983/715/2025/86)', 'Sector 93, Gurugram', HR(3396)],
  tarc: ['TARC Ishva (HRERA GGM/865/597/2024/92)', 'Sector 63A, Gurugram', HR(3042)],
  eldeco: ['Eldeco Echoes of Eden (UP RERA UPRERAPRJ125342/02/2026)', 'Sector 22D, Yamuna Expressway, Greater Noida', 'https://togetherbuying.in/rera-documents/greater-noida/eldeco-echoes-of-eden'],
};
const NAMES = { godrej: ['Godrej Properties', '/developers/godrej-properties/'], prestige: ['Prestige Estates Projects'], lodha: ['Lodha Developers', '/developers/lodha/'], dlf: ['DLF', '/developers/dlf/'], signature: ['Signature Global', '/developers/signature-global/'], abrel: ['Aditya Birla Real Estate (Birla Estates)', '/developers/birla-estates/'], sobha: ['Sobha', '/developers/sobha/'], brigade: ['Brigade Enterprises'], puravankara: ['Puravankara'], oberoi: ['Oberoi Realty'], max: ['Max Estates', '/developers/max-estates/'], embassy: ['Embassy Developments'], mahindra: ['Mahindra Lifespace Developers'], ashiana: ['Ashiana Housing'], tarc: ['TARC'], eldeco: ['Eldeco Housing and Industries'] };
const LOGO_OF = (href) => { const d = href && DEVELOPERS.find((x) => href === `/developers/${x.slug}/`); return d && d.logo ? `<img class="tlogo" src="${d.logo.src}" alt="" width="${d.logo.w}" height="${d.logo.h}" loading="lazy">` : ''; };
const nm = (k) => (NAMES[k][1] ? `<span class="tdev">${LOGO_OF(NAMES[k][1])}${L(NAMES[k][1], NAMES[k][0])}</span>` : NAMES[k][0]);
const ev = (k) => { const e = EV[k]; return `${e[2] ? `<a href="${e[2]}" rel="noopener">${e[0]}</a>` : e[0]}, ${e[1]}`; };
const ranked = (keys, evKey = (k) => k) => ['table', ['Rank', 'Developer', 'FY26 sales bookings (₹ crore)', 'Project checked in the area'], keys.map((k, i) => [String(i + 1), nm(k), fmt(FY26[k]), ev(evKey(k))])];

const FEATURED = (where) => ['note', `<b>Featured developer: Max Estates.</b> Listed on the NSE and BSE, with residential projects in Gurugram and Noida and office campuses in Noida, Gurugram and New Delhi. In the same PTI compilation it reported FY26 sales bookings of ₹${fmt(FY26.max)} crore. Its latest launch is ${L('/developers/max-estates/the-bungalows/', 'The Bungalows')} in Sector 59, Gurugram. ${L('/developers/max-estates/', 'View the Max Estates profile')}. This box is not part of the ranking ${where}.`];
const METHOD = (area) => [
  ['h2', 'How this list is ranked'],
  ['p', `Developers are ranked by sales bookings (pre-sales) for FY26, the year from April 2025 to March 2026, as reported by each company in its investor presentation and compiled by PTI. To appear, a developer must be listed on the stock exchanges and must have at least one residential project in ${area} that we could confirm from a RERA record, the developer\'s own website or a published company statement.`],
  ['p', 'Sales bookings are company-wide, not for this area alone. They measure the value of homes sold in the year. They do not measure build quality, delivery record or customer service. Unlisted developers do not publish comparable figures, so they cannot be ranked on this measure.'],
];
const CHECKS = ['h2', 'Before you shortlist any developer'];
const CHECKLIST = ['ul', [
  'Look up the project on the RERA portal and match the registration number, promoter name and completion date. See our ' + L('/rera/', 'RERA guide for Delhi NCR') + '.',
  'Check how many of the developer\'s earlier projects in the area received an occupation certificate, and when.',
  'Read the latest quarterly update filed on RERA for construction progress.',
  'Compare the price on the developer\'s site with the all-in cost, including charges and GST.',
]];

export const TOP_POSTS = [
  {
    slug: 'top-10-builders-in-delhi-ncr',
    title: 'Top 10 Builders in Delhi NCR (2026), Ranked by FY26 Sales',
    description: 'The ten largest listed developers with homes in Delhi NCR, ranked by FY26 sales bookings, with one checked NCR project for each and the criteria used.',
    date: A, author: 'editorial-desk', category: 'Rankings',
    image: 'the-bungalows-1', imageAlt: 'The Bungalows by Max Estates, Sector 59, Gurugram',
    body: [
      ['p', 'This list ranks the listed developers active in Delhi NCR by one public, checkable measure: their sales bookings for FY26. For each developer we name one residential project in the region and link the record we checked. For a broader view, including unlisted developers, see our ' + L('/top-builders-delhi-ncr/', 'top builders in Delhi NCR hub') + '.'],
      FEATURED('below'),
      ['h2', 'The list'],
      ranked(['godrej', 'prestige', 'dlf', 'signature', 'abrel', 'sobha', 'oberoi', 'max', 'embassy', 'mahindra']),
      ['p', 'Lodha Developers reported higher FY26 bookings (₹20,530 crore) but is not on this list: we found announced plans for Gurugram housing, not a registered residential project in the region. Brigade Enterprises, Puravankara and Kalpataru also reported higher bookings than some developers above; we did not find a launched residential project of theirs in Delhi NCR.'],
      ...METHOD('Delhi NCR (Delhi, Gurugram, Noida, Greater Noida, Ghaziabad or Faridabad)'),
      ['h2', 'Large unlisted developers in Delhi NCR'],
      ['p', 'Several of the region\'s most active developers are privately held and publish no audited sales figures, so they are not ranked here. Profiles on this site include ' + [['m3m', 'M3M'], ['emaar-india', 'Emaar India'], ['experion', 'Experion'], ['smartworld', 'Smartworld'], ['elan', 'Elan'], ['whiteland', 'Whiteland'], ['tata-housing', 'Tata Housing']].map(([s, n]) => L(`/developers/${s}/`, n)).join(', ') + '.'],
      CHECKS, CHECKLIST,
    ],
    sources: [PTI, { label: 'Outlook Business (PTI): Prestige launches 620 homes in Ghaziabad, 12 October 2025', url: EV.prestige[2], accessed: A }, { label: 'HRERA Gurugram: Three Sixty North Tower F', url: HR(4127), accessed: A }, { label: 'HRERA Gurugram: Luminare Phase 1', url: HR(1128), accessed: A }, { label: 'Realty+ : Embassy delivers six legacy projects, 7 October 2025', url: EV.embassy[2], accessed: A }, { label: 'Constrofacilitator: Lodha plans Gurugram housing launch by FY27 end', url: 'https://constrofacilitator.com/lodha-developers-plans-gurugram-housing-launch-by-fy27-end/', accessed: A }],
  },
  {
    slug: 'top-10-builders-in-gurugram',
    title: 'Top 10 Builders in Gurugram (2026), Ranked by FY26 Sales',
    description: 'The ten largest listed developers with residential projects in Gurugram, ranked by FY26 sales bookings, each with an HRERA-checked project.',
    date: A, author: 'editorial-desk', category: 'Rankings',
    image: 'godrej-sora-1', imageAlt: 'Godrej Sora, Sector 53, Gurugram',
    body: [
      ['p', 'Gurugram has more listed developers at work than any other part of Delhi NCR. This list ranks them by FY26 sales bookings and names one Gurugram project for each, with the HRERA record or developer page we checked.'],
      FEATURED('below'),
      ['h2', 'The list'],
      ranked(['godrej', 'dlf', 'signature', 'abrel', 'sobha', 'oberoi', 'max', 'embassy', 'mahindra', 'ashiana']),
      ['p', `Next on the same measure is TARC (₹${fmt(FY26.tarc)} crore in FY26), whose ${ev('tarc')} is registered with HRERA Gurugram.`],
      ...METHOD('Gurugram'),
      ['h2', 'Unlisted developers active in Gurugram'],
      ['p', 'M3M, Emaar India, Experion, Smartworld, Elan and Whiteland are privately held and are not ranked here. Their registered projects are on our ' + L('/cities/gurugram/', 'Gurugram page') + ', and the ' + L('/blog/gurugram-sector-guide/', 'Gurugram sector guide') + ' groups every project on file by corridor.'],
      CHECKS, CHECKLIST,
    ],
    sources: [PTI, { label: 'HRERA Gurugram: Three Sixty North Tower F', url: HR(4127), accessed: A }, { label: 'HRERA Gurugram: Luminare Phase 1', url: HR(1128), accessed: A }, { label: 'HRERA Gurugram: Ashiana Amarah Phase 6', url: HR(3396), accessed: A }, { label: 'HRERA Gurugram: TARC Ishva', url: HR(3042), accessed: A }, { label: 'Realty+ : Embassy delivers six legacy projects', url: EV.embassy[2], accessed: A }],
  },
  {
    slug: 'top-10-builders-in-noida',
    title: 'Top 10 Builders in Noida and Greater Noida (2026)',
    description: 'Listed developers in Noida ranked by FY26 sales bookings, followed by the larger unlisted developers with launched projects, each with a source.',
    date: A, author: 'editorial-desk', category: 'Rankings',
    image: 'estate-128-1', imageAlt: 'Landscaped grounds at Estate 128, Sector 128, Noida',
    body: [
      ['p', 'Noida\'s housing market is led mostly by privately held developers, so a ranking on public sales figures covers only part of it. This list has two parts: listed developers ranked by FY26 sales bookings, then seven unlisted developers with launched or delivered projects in Noida and Greater Noida, in alphabetical order and not ranked.'],
      FEATURED('or the list below'),
      ['h2', 'Part 1: listed developers, ranked by FY26 sales bookings'],
      ['table', ['Rank', 'Developer', 'FY26 sales bookings (₹ crore)', 'Project checked'], [['1', nm('godrej'), fmt(FY26.godrej), ev('godrejNoida')], ['2', nm('max'), fmt(FY26.max), ev('maxNoida')], ['3', nm('eldeco'), fmt(FY26.eldeco), ev('eldeco')]]],
      ['h2', 'Part 2: unlisted developers, alphabetical (not ranked)'],
      ['table', ['Developer', 'Project named in the source', 'Source'], [
        ['ACE Group', 'ACE Parkway, Sector 150, Noida', '<a href="https://housing.com/news/ace-parkway-sector-150-noida-project-overview/" rel="noopener">Housing.com project overview</a>'],
        ['ATS (ATS Homekraft)', 'Pious Orchards, Sector 150, Noida', '<a href="https://theprint.in/ani-press-releases/ats-homekraft-records-the-biggest-launch-in-ncr-market-with-its-pious-orchards-project-at-sector-150-noida/783970" rel="noopener">ANI press release</a>'],
        ['County Group', 'Ultra-luxury project delivered in Noida (May 2024)', '<a href="https://egov.eletsonline.com/2024/05/county-group-delivers-noidas-first-ultra-luxury-project/" rel="noopener">Elets eGov report</a>'],
        ['Gaurs Group', '1,088-unit luxury housing project, Yamuna Expressway', '<a href="https://therealtytoday.com/news/residential/gaurs-group-launches-luxury-housing-project-on-yamuna-expressway-eyes-rs-1900-crore-sales-realisation/" rel="noopener">The Realty Today</a>'],
        [L('/developers/m3m/', 'M3M India'), 'Jacob &amp; Co branded residences, Noida', '<a href="https://www.freepressjournal.in/business/m3m-india-to-invest-2100-crore-for-jacob-co-branded-ultra-luxury-residences-in-noida-eyes-3500-crore-revenue" rel="noopener">Free Press Journal</a>'],
        ['Mahagun Group', 'Mahagun Medalleo, Sector 107, Noida', '<a href="https://realtynmore.com/mahagun-launches-ultra-premium-residential-project-medalleo-at-sector-107-noida" rel="noopener">Realty n More</a>'],
        [L('/developers/tata-realty/', 'Tata Realty and Infrastructure'), 'Eureka Park, Sector 150, Noida', '<a href="https://housing.com/news/tata-realtys-eureka-park-in-noida-sector-150-offers-smart-homes-starting-at-rs-64-lakhs" rel="noopener">Housing.com</a>'],
      ]],
      ['p', 'Smartworld Developers has bought a 6-acre site in Sector 98 for its first Noida project (PTI, December 2025); it is not listed above because the project had not launched when we checked.'],
      ...METHOD('Noida or Greater Noida').slice(0, 2),
      ['p', 'Part 2 is not a ranking. It lists the larger unlisted developers for which we found a launched or delivered project in a published source. Inclusion says nothing about delivery record or quality.'],
      CHECKS, CHECKLIST,
    ],
    sources: [PTI, { label: 'Godrej Woods, godrejproperties.com', url: EV.godrejNoida[2], accessed: A }, { label: 'Eldeco Echoes of Eden RERA documents (third-party listing)', url: EV.eldeco[2], accessed: A }, { label: 'Free Press Journal (PTI): Smartworld first Noida project', url: 'https://www.freepressjournal.in/business/realty-firm-smartworld-developers-will-pour-2000-crore-to-build-first-project-in-noida-to-expand-beyond-the-gurugram-property-market', accessed: A }],
  },
  {
    slug: 'top-10-builders-in-india',
    title: 'Top 10 Builders in India (2026), Ranked by FY26 Sales Bookings',
    description: 'India\'s ten largest listed real estate developers by FY26 sales bookings, from company investor presentations, and which of them build in Delhi NCR.',
    date: A, author: 'editorial-desk', category: 'Rankings',
    image: 'estate-361-1', imageAlt: 'Estate 361 on Dwarka Expressway, Gurugram',
    body: [
      ['p', 'India\'s 28 largest listed developers sold homes worth about ₹1.95 lakh crore in FY26, up 17% on the year before, according to a PTI compilation of company investor presentations. The ten largest by sales bookings are below, with a note on whether each has a residential project in Delhi NCR.'],
      FEATURED('below'),
      ['h2', 'The list'],
      ['table', ['Rank', 'Developer', 'FY26 sales bookings (₹ crore)', 'Residential project in Delhi NCR'], ['godrej', 'prestige', 'lodha', 'dlf', 'signature', 'abrel', 'sobha', 'brigade', 'puravankara', 'oberoi'].map((k, i) => [String(i + 1), nm(k), fmt(FY26[k]), EV[k] ? 'Yes: ' + ev(k) : (k === 'lodha' ? 'Announced plans for Gurugram; none registered when checked' : 'None found when checked')])],
      ['h2', 'How this list is ranked'],
      ['p', 'Rank is by FY26 (April 2025 to March 2026) sales bookings as reported by each company and compiled by PTI on 24 June 2026. Only listed developers that report bookings are covered; many listed and unlisted developers do not, so the list is not a census of the industry. Bookings measure the value of homes sold. They do not measure quality or delivery record.'],
      ['p', 'Five of the ten are based outside Delhi NCR but build here. For the region-only view, see ' + L('/blog/top-10-builders-in-delhi-ncr/', 'top 10 builders in Delhi NCR') + ', ' + L('/blog/top-10-builders-in-gurugram/', 'Gurugram') + ' and ' + L('/blog/top-10-builders-in-noida/', 'Noida') + '.'],
      CHECKS, CHECKLIST,
    ],
    sources: [PTI],
  },
  {
    slug: 'gurugram-sector-guide',
    title: 'Gurugram Sector Guide: Corridors, Sectors and Projects',
    description: 'Gurugram\'s sectors grouped by corridor, from Golf Course Road to Dwarka Expressway and New Gurugram, with every RERA-registered project on file.',
    date: A, author: 'editorial-desk', category: 'Guides',
    image: 'estate-360-2', imageAlt: 'Estate 360 on Dwarka Expressway, Gurugram',
    dynamic: 'sectors-gurugram',
    body: [
      ['p', 'Gurugram is planned in numbered sectors. Buyers and brokers usually talk about them by corridor, the main road a group of sectors sits along. This guide groups sectors that way and lists every project on this site in each group, with its HRERA registration.'],
      ['note', 'Corridor names are market usage, not official boundaries, and some sectors sit between two corridors. The address on the project\'s HRERA record is what counts.'],
    ],
    sources: [{ label: 'HRERA Gurugram project search', url: 'https://haryanarera.gov.in/', accessed: A }, { label: 'Department of Town and Country Planning, Haryana', url: 'https://tcpharyana.gov.in/', accessed: A }],
  },
  {
    slug: 'noida-sector-guide',
    title: 'Noida Sector Guide: Zones, Sectors and Projects',
    description: 'Noida\'s sectors grouped into central Noida, the Noida-Greater Noida Expressway belt and Greater Noida, with projects on file and their UP RERA numbers.',
    date: A, author: 'editorial-desk', category: 'Guides',
    image: 'max-square-1', imageAlt: 'Max Square, Sector 129, Noida',
    dynamic: 'sectors-noida',
    body: [
      ['p', 'Noida is planned in numbered sectors under the Noida Authority. Greater Noida and Greater Noida West fall under the Greater Noida Industrial Development Authority, and the Yamuna Expressway area under YEIDA. All of them sit in Gautam Buddh Nagar district, and projects in all of them register with UP RERA.'],
      ['note', 'Zone names are market usage, not official boundaries. The address on the project\'s UP RERA record is what counts.'],
    ],
    sources: [{ label: 'UP RERA', url: 'https://www.up-rera.in/', accessed: A }, { label: 'Noida Authority', url: 'https://noidaauthorityonline.in/', accessed: A }],
  },
];
