// Blog posts. Every number is taken from the linked primary source on the access date.
// Body is an array of blocks: ['p', html] | ['h2', text] | ['ul', [html,...]] | ['table', cols, rows] | ['note', html]
import { TOP_POSTS } from './blog-top.mjs';
const A = '2026-12-09';

export const AUTHORS = {
  'editorial-desk': {
    slug: 'editorial-desk',
    name: 'Editorial Desk',
    role: 'Research and fact-checking team, Delhi Real Estate Developers',
    bio: 'The Editorial Desk researches and checks the developer profiles, project facts and articles on this site. Every figure is taken from a RERA portal, an official developer website, an exchange filing or a government source, and is dated.',
  },
};

const BASE_POSTS = [
  {
    slug: 'rbi-repo-rate-december-2026-delhi-ncr-home-loans',
    title: 'RBI Raises Repo Rate to 6%: What It Means for Delhi NCR Home Loans',
    description: 'The RBI raised the repo rate by 50 basis points to 6.00% on 4 December 2026. Here is what changed and how it reaches home loan borrowers in Delhi NCR.',
    date: '2026-12-09', author: 'editorial-desk', category: 'Finance',
    image: 'estate-360-1', imageAlt: 'Landscaped central green at Estate 360 on Dwarka Expressway, Gurugram',
    body: [
      ['p', 'The Reserve Bank of India\'s Monetary Policy Committee raised the policy repo rate by 50 basis points to 6.00 per cent on 4 December 2026, after its meeting from 2 to 4 December. The previous rate was 5.50 per cent.'],
      ['h2', 'What the RBI decided'],
      ['table', ['Measure', 'Rate after 4 Dec 2026'], [
        ['Policy repo rate', '6.00% (up 50 bps)'],
        ['Standing Deposit Facility (SDF)', '5.75%'],
        ['Marginal Standing Facility (MSF)', '6.25%'],
        ['Bank Rate', '6.25%'],
        ['Policy stance', 'Calibrated tightening (retained)'],
      ]],
      ['p', 'The committee voted 5 to 1 for the 50 basis point increase, with one member preferring 25 basis points. It projected real GDP growth of 7.5 per cent and CPI inflation of 5.3 per cent for 2026-27, and noted that headline CPI inflation rose to 6.1 per cent in October. The next meeting is scheduled for 3 to 5 February 2027.'],
      ['h2', 'How the change reaches home loan borrowers'],
      ['p', 'Most floating-rate home loans from banks are linked to an external benchmark, usually the repo rate. When the repo rate rises, the lender resets the loan rate on the reset date set out in the loan agreement. Depending on the lender, the borrower then pays a higher EMI or keeps the EMI and has the tenure extended.'],
      ['p', 'Fixed-rate loans are not affected during their fixed period. Loans from housing finance companies are usually linked to the lender\'s own benchmark rate, which the lender may revise in its own time.'],
      ['h2', 'What buyers in Delhi NCR can check'],
      ['ul', [
        'Your loan\'s benchmark and reset date, in the sanction letter or loan agreement.',
        'Whether your lender will raise the EMI or extend the tenure, and whether you can choose.',
        'For a project you are considering, its RERA registration on the relevant portal before you commit. See our <a href="/rera/">RERA guide for Delhi NCR</a>.',
      ]],
      ['note', 'This article explains a policy change and is not financial advice. Rates offered to individual borrowers depend on the lender and the loan terms.'],
    ],
    sources: [
      { label: 'RBI: Monetary Policy Statement, Resolution of the MPC, December 2 to 4, 2026', url: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116', accessed: A },
      { label: 'RBI: Governor\'s Statement, December 4, 2026', url: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64117', accessed: A },
    ],
  },
  {
    slug: 'delhi-ncr-cities-districts-list',
    title: 'Delhi NCR Cities and Districts List: All 25 Districts by State',
    description: 'Complete list of the districts in the National Capital Region by state, with area, from the NCR Planning Board, plus the RERA authority for each main real estate city.',
    date: '2026-12-09', author: 'editorial-desk', category: 'Guides',
    image: 'max-towers-2', imageAlt: 'Max Towers office building in Sector 16B, Noida',
    body: [
      ['p', 'The National Capital Region covers about 55,083 sq. km across four sub-regions: the whole of NCT Delhi and districts of Haryana, Uttar Pradesh and Rajasthan. The list below is the one published by the NCR Planning Board.'],
      ['h2', 'NCR districts by state'],
      ['table', ['Sub-region', 'Districts', 'Area (sq. km)'], [
        ['NCT Delhi', 'Whole of NCT Delhi', '1,483'],
        ['Haryana (14 districts)', 'Faridabad, Gurugram, Nuh, Rohtak, Sonepat, Rewari, Jhajjar, Panipat, Palwal, Bhiwani, Charkhi Dadri, Mahendragarh, Jind, Karnal', '25,327'],
        ['Uttar Pradesh (8 districts)', 'Meerut, Ghaziabad, Gautam Buddh Nagar, Bulandshahr, Baghpat, Hapur, Shamli, Muzaffarnagar', '14,826'],
        ['Rajasthan (2 districts)', 'Alwar, Bharatpur', '13,447'],
      ]],
      ['h2', 'Main real estate cities and their RERA authority'],
      ['p', 'Most residential and office development in the region is concentrated in a handful of cities. Each is covered by one RERA authority:'],
      ['table', ['City', 'District', 'RERA authority'], [
        ['<a href="/cities/delhi/">Delhi</a>', 'NCT Delhi', 'RERA Delhi'],
        ['<a href="/cities/gurugram/">Gurugram</a>', 'Gurugram', 'HRERA Gurugram'],
        ['<a href="/cities/faridabad/">Faridabad</a>', 'Faridabad', 'HRERA Panchkula'],
        ['<a href="/cities/noida/">Noida</a>', 'Gautam Buddh Nagar', 'UP RERA'],
        ['<a href="/cities/greater-noida/">Greater Noida</a> and <a href="/cities/greater-noida-west/">Greater Noida West</a>', 'Gautam Buddh Nagar', 'UP RERA'],
        ['<a href="/cities/ghaziabad/">Ghaziabad</a>', 'Ghaziabad', 'UP RERA'],
      ]],
      ['p', 'For the tehsils within these districts, see <a href="/blog/tehsils-gurugram-noida-ghaziabad/">Tehsils of Gurugram, Gautam Buddh Nagar and Ghaziabad</a>.'],
    ],
    sources: [{ label: 'NCR Planning Board: NCR constituent areas', url: 'https://ncrpb.nic.in/ncrconstituent.html', accessed: A }],
  },
  {
    slug: 'tehsils-gurugram-noida-ghaziabad',
    title: 'Tehsils of Gurugram, Gautam Buddh Nagar (Noida) and Ghaziabad',
    description: 'Official list of tehsils and sub-tehsils in Gurugram, Gautam Buddh Nagar and Ghaziabad districts, taken from each district administration website.',
    date: '2026-12-09', author: 'editorial-desk', category: 'Guides',
    image: 'estate-128-1', imageAlt: 'Landscaped grounds at Estate 128, Sector 128, Noida',
    body: [
      ['p', 'A tehsil is the revenue sub-division of a district. Property registration, land records and mutation are handled at the tehsil level, so it helps to know which tehsil a project falls in. The lists below are taken from the official website of each district administration.'],
      ['h2', 'Gurugram district (Haryana)'],
      ['table', ['Level', 'Names'], [
        ['Sub-divisions (5)', 'Gurugram, Sohna, Badshahpur, Pataudi, Manesar'],
        ['Tehsils (5)', 'Gurgaon, Sohna, Pataudi, Farrukh Nagar, Manesar'],
        ['Sub-tehsils (4)', 'Wazirabad, Badshahpur, Kadipur, Harsaru'],
      ]],
      ['p', 'Sector 36A on Dwarka Expressway, for example, falls in village Harsaru, which appears as the Harsaru sub-tehsil above (per the HRERA record for Estate 360).'],
      ['h2', 'Gautam Buddh Nagar district (Noida, Greater Noida)'],
      ['table', ['Level', 'Names'], [['Tehsils (3)', 'Sadar, Dadri, Jewar']]],
      ['h2', 'Ghaziabad district'],
      ['table', ['Tehsil', 'Revenue villages'], [['Ghaziabad', '85'], ['Modinagar', '131'], ['Loni', '50']]],
      ['p', 'See the full <a href="/blog/delhi-ncr-cities-districts-list/">list of Delhi NCR districts</a> for the wider region.'],
    ],
    sources: [
      { label: 'Gurugram district administration: Administrative setup', url: 'https://gurugram.gov.in/administrative-setup/', accessed: A },
      { label: 'Gautam Buddh Nagar district: Tehsils', url: 'https://gbnagar.nic.in/tehsil/', accessed: A },
      { label: 'Ghaziabad district: Tehsils', url: 'https://ghaziabad.nic.in/en/tehsil/', accessed: A },
      { label: 'HRERA Gurugram: Estate 360 project record', url: 'https://haryanarera.gov.in/view_project/searchprojectDetail/2993', accessed: A },
    ],
  },
  {
    slug: 'max-estates-projects-delhi-ncr-rera',
    title: 'Max Estates Projects in Delhi NCR: Full List with RERA Numbers',
    description: 'Every Max Estates residential and office project in Noida, Gurugram and New Delhi, with location, homes offered and RERA registration numbers.',
    date: '2026-12-09', author: 'editorial-desk', category: 'Developers',
    image: 'estate-361-2', imageAlt: 'Towers at Estate 361 on Dwarka Expressway, Gurugram, at dusk',
    dynamic: 'max-projects',
    body: [
      ['p', 'Max Estates, established in 2016 and listed on the NSE and BSE, has residential projects in Noida and Gurugram and office campuses in Noida, Gurugram and New Delhi. The tables below list each project with the RERA registration published on the developer\'s project page.'],
    ],
    sources: [
      { label: 'Max Estates official website', url: 'https://maxestates.in/', accessed: A },
      { label: 'HRERA Gurugram: Estate 360 project record', url: 'https://haryanarera.gov.in/view_project/searchprojectDetail/2993', accessed: A },
    ],
  },
];

export const POSTS = [...TOP_POSTS, ...BASE_POSTS];
