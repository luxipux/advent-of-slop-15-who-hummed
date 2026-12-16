// The evidence of case 2.
import { item } from '../evidence';
import { a } from '../ui';
import { ENTSOE } from './case';
import { NASA } from './suspects';

export const evidence = (): (Node | string)[] => [
  item(
    'A. The reports of the grid operators',
    [
      'Source',
      'ENTSO-E, the European association of transmission system operators: ',
      a(ENTSOE.march6, '6 March'),
      ', ',
      a(ENTSOE.march8, '8 March'),
      ' and ',
      a(ENTSOE.april3, '3 April 2018'),
    ],
    [
      'Taken',
      '25 countries, deviation since mid-January, average 49.996 Hz, 113 GWh missing, clocks close to six minutes late, deviation ended by 8 March, average 50.01 Hz in March, clocks back on time on 3 April.',
    ],
    ['Licence', 'Cited and retold in our own words. No text or pictures were copied.'],
  ),
  item(
    'B. The delay curve',
    ['Source', 'Our own sum, from the averages in A. It is a model and not a measurement.'],
    [
      'Worked out',
      'A clock that counts 50 beats as one second loses (50 − 49.996) ÷ 50 of the time: one beat every 250 seconds, 6.9 seconds a day, 5 min 46 s in the 50 days from 15 January to 6 March. At 50.01 Hz it wins back 17.3 seconds a day.',
    ],
    ['Simplified', 'ENTSO-E says “mid-January”, we take the 15th. The real beat wobbled up and down all the time. We draw its averages as straight lines.'],
    [
      'Left out',
      'Second by second recordings exist, for example ',
      a('https://zenodo.org/records/3744121', 'on Zenodo'),
      '. Their owner keeps the copyright, so they are only linked here.',
    ],
  ),
  item(
    'C. The map',
    ['Source', a('https://www.naturalearthdata.com/', 'Natural Earth'), ', countries 1:50 million, public domain'],
    [
      'Grids',
      'Membership in early 2018 after Wikipedia, ',
      a('https://en.wikipedia.org/w/index.php?title=Synchronous_grid_of_Continental_Europe&action=history', '“Synchronous grid of Continental Europe”'),
      ', as it stood in March 2018. Facts only, no text copied.',
    ],
    ['Simplified', 'Small islands, western Ukraine and North Africa are not exact. The city answers follow from the grid. Nobody was interviewed.'],
  ),
  item(
    'D. The Moon',
    ['Source', a(NASA, 'NASA Goddard, “Eclipses and the Earth’s rotation”')],
    ['Taken', 'The day grows by about 2.3 milliseconds per century, which adds up to roughly 40 seconds over a century.'],
  ),
];
