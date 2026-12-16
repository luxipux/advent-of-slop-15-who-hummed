// The evidence of case 3.
import { item } from '../evidence';
import { a } from '../ui';
import { SOURCE } from './case';

export const evidence = (): (Node | string)[] => [
  item(
    'A. The depth of the sea',
    ['Source', a(SOURCE.gebco, 'GEBCO Compilation Group'), ': the GEBCO_2022 Grid and ', a(SOURCE.gebco2008, 'the GEBCO one minute grid, version of 2008'), ', read at the CEDA archive'],
    ['Licence', 'Public domain. ', a(SOURCE.gebcoTerms, 'Terms of use'), '. GEBCO does not endorse this page. Not for navigation.'],
    [
      'Worked out',
      'A window of about 150 by 150 km. The grid of 2022 was averaged to the points of the older one, which are one minute of arc apart. “Measured” means that at least half of the cell comes from soundings. Inside the outline that is 79 percent of the fine grid, in the whole window 15 percent.',
    ],
    ['Honest note', 'Grids keep changing. The one of 2026 has an estimated spot just outside the outline that is much shallower, 123 m. No ship has measured it.'],
  ),
  item(
    'B. The voyage and the chain of copies',
    ['Source', 'Seton, Williams, Zahirovic and Micklethwaite, “Obituary: Sandy Island (1876–2012)”, ', a(SOURCE.eos, 'Eos 94 (15), 2013'), ', ', a(SOURCE.eosCopy, 'free copy')],
    ['Taken', 'Size 25 × 5 km, the crossing 5 km to the south, about 1,300 m at the shallowest, the way from paper charts to World Vector Shoreline, GSHHS, depth grids, land masks and web maps, and the pumice idea.'],
    ['Open', 'Which paper chart went into World Vector Shoreline is not known. What the crew of the Velocity saw is not known either.'],
    ['Licence', 'Cited and retold in our own words.'],
  ),
  item(
    'C. The old maps',
    ['Scan', a(SOURCE.scan, 'British Admiralty chart, 1908, on Wikimedia Commons'), ', public domain. Only recompressed.'],
    ['Redrawn', 'All other sheets, after ', a(SOURCE.blog, 'the list of maps on the GeoGarage blog'), ' and the paper in B. We did not copy those scans, because we could not settle their terms.'],
    ['Coast', a('https://www.naturalearthdata.com/', 'Natural Earth'), ', public domain. It is the coast of today on every sheet.'],
    ['Surprise', 'The file ', a(SOURCE.ghost, 'ne_50m_admin_0_countries'), ' still contains Sandy Island as a part of New Caledonia. We saw it in version 5.1.2 and in the main branch in December 2026, and took it off every sheet but the last one. The 1:10m land file does not have it.'],
  ),
  item(
    'D. The chart makers',
    ['Australia', 'A statement of the Australian Hydrographic Service from 2012, ', a(SOURCE.blog, 'quoted on the GeoGarage blog'), ': the report of 1876, the search, the deletion on 22 March 1985, and why nautical charts have no traps.'],
    ['France', a(SOURCE.shom, 'Press release of SHOM, December 2012'), ': deleted in March 1979 after a flight over the spot, and the underwater mountain at 1,474 m. The paper in B says 1974, so we only say “the 1970s”.'],
    ['1876 and 1879', a(SOURCE.abc, 'ABC News'), ' and ', a(SOURCE.guardian, 'The Guardian'), ', 2012, about the report of the Velocity and the directory for sailors.'],
    ['Background', a(SOURCE.wiki, 'Wikipedia, “Sandy Island, New Caledonia”'), ', CC BY-SA 4.0. Facts only, no text copied.'],
  ),
  item('E. Left out', ['Satellite photo', 'Not shipped. An empty sea in a picture proves little without a check of the exact position. The depth does it better.']),
];
