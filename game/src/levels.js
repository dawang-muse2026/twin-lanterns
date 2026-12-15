// The five Twin Lanterns scenes, in play order, with every difference's
// hit-circle (scene coordinates, 560x500) and the words the game uses for it.
import { drawMarket, drawHarbor } from './scenes-market-harbor.js';
import { drawGarden, drawSnow } from './scenes-garden-snow.js';
import { drawCoral } from './scenes-coral.js';

const d = (id, x, y, r, label) => ({ id, x, y, r, label });

export const LEVELS = [
  {
    id: 'market', name: 'Lantern Market', sub: 'Dusk on Lantern Street',
    time: 150, hints: 3, draw: drawMarket, accent: '#ffb35c',
    diffs: [
      d('moon', 472, 64, 38, 'The moon took a bite'),
      d('lantern', 412, 182, 32, 'A lantern changed colour'),
      d('window', 95, 230, 30, 'A window went dark'),
      d('cat', 428, 280, 36, 'The roof cat slipped away'),
      d('sign', 104, 378, 36, 'The stall sign was repainted'),
      d('fruit', 104, 430, 36, 'Oranges became apples'),
      d('steam', 466, 370, 34, 'A bowl stopped steaming'),
    ],
  },
  {
    id: 'harbor', name: 'Harbor at Dawn', sub: 'First light on the pier',
    time: 150, hints: 3, draw: drawHarbor, accent: '#7fd4ff',
    diffs: [
      d('pennant', 253, 252, 28, 'The pennant changed colour'),
      d('lighthouse', 492, 246, 32, 'A lighthouse stripe changed'),
      d('gull', 112, 318, 32, 'The gull flew off'),
      d('sail', 272, 332, 46, 'The big sail turned gold'),
      d('fish', 138, 376, 30, 'A fish tail turned pink'),
      d('oar', 481, 438, 36, 'The oar went missing'),
      d('buoy', 356, 452, 36, 'The buoy changed colour'),
    ],
  },
  {
    id: 'garden', name: 'Tea Garden Pond', sub: 'Koi, blossom and quiet water',
    time: 165, hints: 3, draw: drawGarden, accent: '#8fce97',
    diffs: [
      d('blossom', 78, 232, 38, 'Blossom turned white'),
      d('roundwindow', 226, 276, 30, 'A flower appeared in the round window'),
      d('teasign', 327, 325, 30, 'The tea sign changed its mark'),
      d('gardencat', 398, 364, 34, 'The garden cat wandered off'),
      d('stonelight', 457, 371, 32, 'The stone lantern went out'),
      d('koi', 168, 430, 40, 'A koi turned blue'),
      d('lily', 228, 456, 30, 'The lily flower changed colour'),
      d('bedflower', 143, 476, 28, 'One bed flower turned blue'),
    ],
  },
  {
    id: 'snow', name: 'Snow Observatory', sub: 'Aurora over the village',
    time: 180, hints: 3, draw: drawSnow, accent: '#bcd9ff',
    diffs: [
      d('snowmoon', 74, 70, 36, 'A star appeared on the moon'),
      d('telescope', 474, 222, 40, 'The telescope swung round'),
      d('domeslit', 444, 248, 30, 'The dome slit went dark'),
      d('smoke', 152, 216, 40, 'Chimney smoke vanished'),
      d('treestar', 316, 278, 32, 'The tree star turned blue'),
      d('scarf', 140, 414, 34, 'The skater\u2019s scarf changed'),
      d('carrot', 436, 416, 34, 'The snowman\u2019s nose drooped'),
      d('mitten', 336, 470, 32, 'A red mitten was picked up'),
    ],
  },
  {
    id: 'coral', name: 'Coral Kingdom', sub: 'The deep finale',
    time: 210, hints: 4, draw: drawCoral, accent: '#5eead4',
    diffs: [
      d('stripes', 210, 240, 34, 'A fish lost its stripes'),
      d('turtle', 154, 132, 42, 'A star appeared on the turtle'),
      d('bubblering', 386, 108, 34, 'A bubble ring popped'),
      d('jelly', 512, 206, 42, 'The jellyfish changed glow'),
      d('gem', 280, 306, 36, 'The arch gem turned pink'),
      d('crown', 66, 292, 38, 'The seahorse gained a crown'),
      d('bow', 292, 330, 38, 'The octopus gained a bow'),
      d('pearl', 489, 392, 40, 'A pearl replaced the gold'),
      d('anemone', 116, 440, 40, 'An anemone changed colour'),
      d('starfish', 342, 468, 36, 'The starfish turned blue'),
    ],
  },
];
