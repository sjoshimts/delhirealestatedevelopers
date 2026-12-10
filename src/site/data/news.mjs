// Dated news and events. Every item names its primary source with an access date.
// Items with `developer` also appear on that developer's profile. Items without one are market or policy news.
// Never add a figure here that the listed source does not state.
const A = '2026-12-10';
const RBI = 'https://rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=64116';

export const NEWS = [
  {
    slug: 'rbi-raises-repo-rate-to-6-percent-december-2026', kind: 'Policy', date: '2026-12-04', city: null,
    title: 'RBI raises repo rate by 50 basis points to 6.00%',
    summary: 'The Monetary Policy Committee raised the policy repo rate from 5.50% to 6.00% on 4 December 2026. Repo-linked home loan rates are expected to move up.',
    body: [
      'The Reserve Bank of India\'s Monetary Policy Committee raised the policy repo rate by 50 basis points, from 5.50% to 6.00%, in its resolution of 4 December 2026. The standing deposit facility rate moves to 5.75%, and the marginal standing facility rate and the Bank Rate to 6.25%.',
      'The committee kept its stance at calibrated tightening. The vote on the rate was 5 to 1. The RBI projects real GDP growth of 7.5% and CPI inflation of 5.3% for 2026-27. The next MPC meeting is scheduled for 3 to 5 February 2027.',
      'For home buyers in Delhi NCR, most new floating-rate home loans are linked to an external benchmark such as the repo rate. Lenders pass on a change at the next reset date set in the loan agreement, so EMIs or loan tenures on these loans are likely to rise. Buyers should check the reset clause and the spread with their lender.',
    ],
    related: [['/blog/rbi-repo-rate-december-2026-delhi-ncr-home-loans/', 'What the repo rate rise means for Delhi NCR home loans']],
    sources: [{ label: 'RBI press release: Monetary Policy Statement, 4 December 2026', url: RBI, accessed: A }],
  },
  {
    slug: 'delhi-construction-ban-december-10-to-january-20', kind: 'Policy', date: '2026-12-10', city: 'delhi',
    title: 'Delhi construction and demolition ban in force from 10 December to 20 January',
    summary: 'A complete ban on construction and demolition in Delhi runs from 10 December 2026 to 20 January 2027, under the Delhi government\'s winter pollution plan.',
    body: [
      'The Delhi government\'s winter action plan, announced in late September 2026, sets two stages of curbs on building work in Delhi. From 1 November 2026 to 31 January 2027, dust-generating demolition and outdoor civil construction are barred. From 10 December 2026 to 20 January 2027, construction and demolition activity is fully halted.',
      'Reports of the plan list urgent government projects and emergency work as exempt, and say interior work such as finishing, plumbing and electrical work can continue with dust control. The plan applies to the National Capital Territory of Delhi. Gurugram, Noida, Ghaziabad and Faridabad follow the Commission for Air Quality Management\'s GRAP orders, which tighten by stage as the AQI rises.',
      'For buyers of under-construction homes in Delhi, a six-week stoppage can push site schedules. The completion date that binds a promoter is the one on the RERA registration, and any extension has to be sought from the authority.',
    ],
    related: [['/rera/', 'How to check a project on RERA']],
    sources: [
      { label: 'India TV News: Delhi govt announces complete construction ban from December 10 to January 20', url: 'https://www.indiatvnews.com/delhi/delhi-govt-announces-complete-construction-ban-from-december-10-to-january-20-2026-09-28-1055501', accessed: A },
      { label: 'Outlook India: what we know about Delhi\'s winter pollution plan', url: 'https://www.outlookindia.com/national/delhi-pollution-curbs-construction-ban-from-november-1-parking-charges-doubled', accessed: A },
      { label: 'Commission for Air Quality Management (GRAP)', url: 'https://caqm.nic.in/', accessed: A },
    ],
  },
  {
    slug: 'max-estates-sells-first-phase-the-bungalows-gurugram', kind: 'Sales', date: '2026-11-23', city: 'gurugram', developer: 'max-estates', project: 'the-bungalows',
    title: 'Max Estates reports all 131 homes sold in first phase of The Bungalows, Gurugram',
    summary: 'The company says the first phase of The Bungalows in Sector 59, Gurugram, sold out: 131 homes, about 7.7 lakh sq ft, with an estimated value of about ₹2,319 crore.',
    body: [
      'Max Estates said on 23 November 2026 that all 131 residences in the first phase of The Bungalows, Sector 59, Gurugram, had been sold. The company puts the phase at about 7.7 lakh sq ft of saleable area, with an estimated gross development value of about ₹2,319 crore.',
      'The full project has 243 residences across two towers on about 7.25 acres near Golf Course Extension Road, with an estimated gross development value of about ₹4,000 crore, according to the company. It was registered with HARERA Gurugram on 6 November 2026.',
    ],
    sources: [{ label: 'Equity Bulls: Max Estates announces complete sell-out of first phase', url: 'https://www.equitybulls.com/news/379453/max-estates-announces-complete-sell-out-first-phase', accessed: A }],
  },
  {
    slug: 'max-estates-launches-the-bungalows-sector-59-gurugram', kind: 'Launch', date: '2026-11-15', city: 'gurugram', developer: 'max-estates', project: 'the-bungalows',
    title: 'Max Estates launches The Bungalows in Sector 59, Gurugram',
    summary: 'Luxury residential project of 243 homes in two towers near Golf Course Extension Road, registered with HARERA Gurugram on 6 November 2026.',
    body: [
      'Max Estates launched The Bungalows, a residential project in Sector 59, Gurugram, near Golf Course Extension Road. The company describes 243 residences across two towers on about 7.25 acres, including 4 and 4.5 bedroom homes, townhouses and penthouses.',
      'The project is registered with HARERA Gurugram under RC/REP/HARERA/GGM/1099/831/2026/71, dated 6 November 2026. The company estimates its gross development value at about ₹4,000 crore.',
    ],
    sources: [
      { label: 'Equity Bulls: Max Estates The Bungalows', url: 'https://www.equitybulls.com/news/378999/max-estates-the-bungalows-reimagines-luxury-living-through-privacy-led-architect', accessed: A },
      { label: 'The Bungalows project page, maxestates.in', url: 'https://maxestates.in/residential-projects/gurgaon/the-bungalows', accessed: A },
    ],
  },
  {
    slug: 'birla-estates-birla-arika-phase-2-bookings', kind: 'Sales', date: '2026-04-07', city: 'gurugram', developer: 'birla-estates', project: 'birla-arika',
    title: 'Birla Estates reports over ₹1,600 crore in bookings at Birla Arika Phase 2',
    summary: 'The company said 97% of the Phase 2 inventory at Birla Arika, Sectors 31-32A, Gurugram, was booked within a month of launch.',
    body: [
      'Birla Estates, a subsidiary of Aditya Birla Real Estate, said bookings at Phase 2 of Birla Arika in Gurugram crossed ₹1,600 crore within a month of launch, with 152 of 156 units, or 97%, booked.',
      'Birla Arika is registered with HARERA Gurugram. The registration details are on the project page linked below.',
    ],
    sources: [{ label: 'Free Press Journal: Birla Estates records ₹1,600 crore bookings', url: 'https://www.freepressjournal.in/business/birla-estates-records-1600-crore-bookings-with-97-sales-at-gurugram-project-launch', accessed: A }],
  },
];

// Upcoming events. Dates come from the organiser where it lists them; listings from event directories say so.
export const EVENTS = [
  { slug: 'ficci-construction-ecosystem-forum', name: 'FICCI Forum on Technology-Led Transformation of India\'s Construction Ecosystem', start: '2026-12-15', end: '2026-12-15', city: 'delhi', venue: 'New Delhi', organiser: 'FICCI',
    about: 'Industry forum on technology in construction, organised by the Federation of Indian Chambers of Commerce and Industry.',
    source: { label: 'FICCI event page', url: 'https://ficci.in/event-details/25092629343372', accessed: A } },
  { slug: 'acetech-new-delhi-2026', name: 'ACETECH New Delhi', start: '2026-12-17', end: '2026-12-20', city: 'delhi', venue: 'Pragati Maidan, New Delhi', organiser: 'ABEC Exhibitions & Conferences',
    about: 'Trade show for architecture, building materials, interiors and construction. The listing notes that dates can change, so confirm with the organiser.',
    source: { label: 'EventsEye listing', url: 'https://www.eventseye.com/fairs/f-acetech-new-delhi-15932-0.html', accessed: A } },
  { slug: 'real-estate-banking-finance-expo-gurugram', name: 'Real Estate, Banking & Finance Expo', start: '2027-01-15', end: '2027-01-18', city: 'gurugram', venue: 'HUDA Grounds, Gurugram', organiser: 'Paramount Exhibitors',
    about: 'Consumer property and home-loan fair with developers and lenders.',
    source: { label: 'Organiser event page', url: 'https://www.iitexpo.com/event/real/', accessed: A } },
  { slug: 'irex-new-delhi-2027', name: 'IREX International Real Estate Expo, New Delhi', start: '2027-11-12', end: '2027-11-13', city: 'delhi', venue: 'Le Meridien, New Delhi', organiser: 'IREX',
    about: 'Show for international property and residency-by-investment programmes, aimed at Indian buyers.',
    source: { label: 'IREX show page', url: 'https://irexindia.com/show/', accessed: A } },
];
