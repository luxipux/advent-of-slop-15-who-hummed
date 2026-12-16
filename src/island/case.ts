// What the reader has found out so far in case 3.
import type { Chapter as AnyChapter } from '../story';
import { type Grid, type PackedGrid, unpack } from './model';
import type { Findings } from './score';

export type Evidence = {
  /** Worked out by data-prep/island.py from the full grids. */
  facts: { outline_shallowest_m: number; outline_deepest_m: number; old_top_m: number; old_land_cells: [number, number][] };
  land: string;
  /** Sandy Island as Natural Earth still has it. */
  ghost: string;
  reefs: string;
  depth: Grid;
};
export type Case = { evidence: Evidence; findings: Findings; opened: number };
export type Chapter = AnyChapter<Case>;

export const newCase = (evidence: Evidence): Case => ({
  evidence,
  findings: {
    sheetWrong: null,
    sounded: [],
    depthWrong: null,
    stamps: {},
    firstWrong: null,
    witnessWrong: null,
    accusation: { culprit: '', first: '', proof: '' },
    hints: 0,
    seconds: 0,
  },
  opened: performance.now(),
});

export const loadEvidence = async (): Promise<Evidence> => {
  const answer = await fetch('./data/island.json');
  if (!answer.ok) throw new Error(`island.json: ${answer.status}`);
  const { depth, ...rest } = (await answer.json()) as Omit<Evidence, 'depth'> & { depth: PackedGrid };
  return { ...rest, depth: unpack(depth) };
};

export const SOURCE = {
  eos: 'https://doi.org/10.1002/2013EO150001',
  eosCopy: 'https://www.earthbyte.org/Resources/Pdf/Seton_etal_SandyIsland_EOS2013.pdf',
  shom: 'https://web.archive.org/web/20160303230807/http://www.shom.fr/fileadmin/data-www/DMI/Communiques_de_presse/2012/COMMUNIQUE-DE-PRESSE-SANDY-ISLAND.doc',
  blog: 'https://blog.geogarage.com/2012/11/south-pacific-sandy-island-proven-not.html',
  abc: 'https://www.abc.net.au/news/2012-12-03/an-mystery-sable-island-was-a-whaling-ship/4403904',
  guardian: 'https://www.theguardian.com/world/2012/nov/29/sandy-island-whaling-ship-origin',
  scan: 'https://commons.wikimedia.org/wiki/File:Sandy_Island_on_1908_chart_-_cropped.jpg',
  ghost: 'https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson',
  wiki: 'https://en.wikipedia.org/wiki/Sandy_Island,_New_Caledonia',
  gebco2008: 'https://catalogue.ceda.ac.uk/uuid/e7b366a8516240b7a023edb25fdaf1bf',
  gebco: 'https://www.gebco.net/data-products/gridded-bathymetry',
  gebcoTerms: 'https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use',
};

export const CHART = {
  src: './img/chart-1908.webp',
  alt: 'Part of a British Admiralty chart from 1908: west of New Caledonia a dotted oval with the words “Sandy I., Velocity 1876”',
};

/** 1488 → "1,488 m" */
export const metres = (n: number): string => `${Math.round(Math.abs(n)).toLocaleString('en-GB')} m`;
